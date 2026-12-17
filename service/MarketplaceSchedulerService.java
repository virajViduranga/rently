package com.rently.rently_backend.service;

import com.rently.rently_backend.dto.MarketplaceDtos.ConfirmCompletionOrClaimDamageRequest;
import com.rently.rently_backend.model.Booking;
import com.rently.rently_backend.model.Dispute;
import com.rently.rently_backend.model.Review;
import com.rently.rently_backend.model.enums.BookingStatus;
import com.rently.rently_backend.model.enums.DisputeStatus;
import com.rently.rently_backend.model.enums.ListingType;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class MarketplaceSchedulerService {

    private final MongoTemplate mongoTemplate;
    private final BookingAndEscrowService bookingAndEscrowService;
    private final EngagementAndSupportService engagementAndSupportService;
    private final NotificationService notificationService;

    /**
     * JOB 1 (Runs every 1 minute):
     * Auto-expires:
     *  (a) Unanswered PENDING booking requests past `providerResponseDeadlineAt`
     *  (b) Unpaid AWAITING_PAYMENT / ACCEPTED bookings past `paymentExpiryDeadlineAt`
     * Releases any temporary availability blocks and notifies the customer to pick a backup provider.
     */
    @Scheduled(fixedRate = 60_000)
    public void autoExpireUnansweredAndUnpaidBookings() {
        Instant now = Instant.now();

        // 1A. Expire unanswered PENDING requests
        Query unansweredQuery = new Query(Criteria.where("status").is(BookingStatus.PENDING)
                .and("schedule.providerResponseDeadlineAt").lt(now));
        List<Booking> expiredRequests = mongoTemplate.find(unansweredQuery, Booking.class);

        for (Booking booking : expiredRequests) {
            booking.setStatus(BookingStatus.EXPIRED);
            mongoTemplate.save(booking);
            bookingAndEscrowService.releaseCalendarBlockAndRestoreStock(booking);
            bookingAndEscrowService.logBookingEvent(
                    booking.getId(), "PENDING", BookingStatus.EXPIRED, "SYSTEM", "SYSTEM_TIMER",
                    "Provider response window expired");

            notificationService.notifyUser(
                    booking.getCustomerId(),
                    "BOOKING_REQUEST_EXPIRED",
                    "Provider Didn't Respond in Time (" + booking.getBookingNumber() + ")",
                    "You have not been charged. Tap to view available backup providers nearby.",
                    "/listings/search?categoryId=" + booking.getListingId());
        }

        // 1B. Expire unpaid AWAITING_PAYMENT / ACCEPTED bookings
        Query unpaidQuery = new Query(Criteria.where("status").in(BookingStatus.AWAITING_PAYMENT, BookingStatus.ACCEPTED)
                .and("schedule.paymentExpiryDeadlineAt").lt(now));
        List<Booking> unpaidBookings = mongoTemplate.find(unpaidQuery, Booking.class);

        for (Booking booking : unpaidBookings) {
            BookingStatus prev = booking.getStatus();
            booking.setStatus(BookingStatus.EXPIRED);
            booking.setCancellationMeta(Booking.CancellationMeta.builder()
                    .cancelledByRole("SYSTEM_AUTO")
                    .reasonCode("PAYMENT_TIMEOUT")
                    .notes("Payment window expired before escrow capture")
                    .cancelledAt(now)
                    .build());
            mongoTemplate.save(booking);
            bookingAndEscrowService.releaseCalendarBlockAndRestoreStock(booking);
            bookingAndEscrowService.logBookingEvent(
                    booking.getId(), prev.name(), BookingStatus.EXPIRED, "SYSTEM", "SYSTEM_TIMER",
                    "Payment deadline expired; slot released");
        }
    }

    /**
     * JOB 2 (Runs every 5 minutes):
     * Detects IN_PROGRESS bookings past `requestedEndAt`, transitions them to OVERDUE,
     * recalculates accrued hourly late fees (`latePenaltyTotal`), and if overdue > 24 hours,
     * flags a Police / Legal Incident Pack for unreturned high-value items.
     */
    @Scheduled(fixedRate = 300_000)
    public void processOverdueBookingsAndAccrueLateFees() {
        Instant now = Instant.now();
        // Grace period of 15 minutes after requestedEndAt before marking OVERDUE
        Instant graceCutoff = now.minus(Duration.ofMinutes(15));

        Query overdueQuery = new Query(Criteria.where("status").in(BookingStatus.IN_PROGRESS, BookingStatus.OVERDUE)
                .and("schedule.requestedEndAt").lt(graceCutoff));
        List<Booking> overdueList = mongoTemplate.find(overdueQuery, Booking.class);

        for (Booking booking : overdueList) {
            BookingStatus prev = booking.getStatus();
            double accruedLatePenalty = booking.calculateOverduePenaltyNow();
            booking.getPricingSnapshot().setLatePenaltyTotal(accruedLatePenalty);

            if (prev == BookingStatus.IN_PROGRESS) {
                booking.setStatus(BookingStatus.OVERDUE);
                bookingAndEscrowService.logBookingEvent(
                        booking.getId(), "IN_PROGRESS", BookingStatus.OVERDUE, "SYSTEM", "SYSTEM_TIMER",
                        "Rental passed return deadline; hourly late fee meter started");

                notificationService.notifyUser(
                        booking.getCustomerId(),
                        "BOOKING_OVERDUE",
                        "Return Overdue: " + booking.getBookingNumber(),
                        "Your rental period has ended. Please return the item or request an extension to avoid further late fees.",
                        "/customer/bookings/" + booking.getId());
            }

            // If overdue for more than 24 hours on an ITEM rental, auto-escalate & generate Legal Incident Pack
            long hoursOverdue = Duration.between(booking.getSchedule().getRequestedEndAt(), now).toHours();
            if (hoursOverdue >= 24 && booking.getBookingType() == ListingType.ITEM) {
                ensureUnreturnedTheftDisputeAndLegalPack(booking);
            }

            mongoTemplate.save(booking);
        }
    }

    /**
     * JOB 3 (Runs every 2 minutes):
     * 2-Hour Deposit Auto-Release!
     * Finds RETURN_PENDING bookings where `inspectionWindowExpiresAt` has passed without the provider
     * raising a damage dispute, and automatically completes the booking & releases the customer's deposit.
     */
    @Scheduled(fixedRate = 120_000)
    public void autoReleaseDepositsAfterInspectionWindow() {
        Instant now = Instant.now();
        Query readyForAutoRelease = new Query(Criteria.where("status").is(BookingStatus.RETURN_PENDING)
                .and("schedule.inspectionWindowExpiresAt").lt(now));
        List<Booking> bookingsToRelease = mongoTemplate.find(readyForAutoRelease, Booking.class);

        for (Booking booking : bookingsToRelease) {
            try {
                ConfirmCompletionOrClaimDamageRequest autoApproveReq = new ConfirmCompletionOrClaimDamageRequest();
                autoApproveReq.setAllGoodReleaseDeposit(true);
                bookingAndEscrowService.finalizeCompletionOrOpenDispute(
                        "SYSTEM_AUTO_TIMER", booking.getId(), autoApproveReq, true);
                log.info("Auto-released deposit and completed booking {} after 2h inspection window.", booking.getBookingNumber());
            } catch (Exception ex) {
                log.error("Failed to auto-release booking {}: {}", booking.getBookingNumber(), ex.getMessage());
            }
        }
    }

    /**
     * JOB 4 (Runs every 15 minutes):
     * Auto-resolves disputes in `AWAITING_ADDITIONAL_PROOF_24H` if the claiming party failed to upload
     * the requested repair receipt/proof before the 24-hour deadline.
     */
    @Scheduled(fixedRate = 900_000)
    public void autoResolveDisputesOnProofTimeout() {
        Instant now = Instant.now();
        Query expiredProofQuery = new Query(Criteria.where("status").is(DisputeStatus.AWAITING_ADDITIONAL_PROOF_24H)
                .and("evidenceBundle.additionalProofRequested.deadlineAt").lt(now));
        List<Dispute> timedOutDisputes = mongoTemplate.find(expiredProofQuery, Dispute.class);

        for (Dispute dispute : timedOutDisputes) {
            List<String> submitted = dispute.getEvidenceBundle() != null
                    && dispute.getEvidenceBundle().getAdditionalProofRequested() != null
                    ? dispute.getEvidenceBundle().getAdditionalProofRequested().getSubmittedUrls()
                    : List.of();

            if (submitted == null || submitted.isEmpty()) {
                Booking booking = mongoTemplate.findById(dispute.getBookingId(), Booking.class);
                if (booking != null) {
                    bookingAndEscrowService.issueFullCustomerRefund(
                            booking, "DISPUTE_SPLIT_REFUND", "SYSTEM_AUTO", null);
                    booking.setStatus(BookingStatus.COMPLETED);
                    mongoTemplate.save(booking);
                }
                dispute.setResolution(Dispute.DisputeResolution.builder()
                        .outcome("AUTO_RESOLVED_PROOF_TIMEOUT")
                        .customerRefundAmount(dispute.getDisputedAmount())
                        .providerPayoutAmount(0.0)
                        .platformFeeRetainedAmount(0.0)
                        .justificationSummary("Claiming party did not submit requested proof within 24 hours.")
                        .resolvedAt(now)
                        .build());
                dispute.setStatus(DisputeStatus.RESOLVED);
                mongoTemplate.save(dispute);
            }
        }
    }

    /**
     * JOB 5 (Runs every 30 minutes):
     *  (a) Reveals blind reviews past their 48-hour window (`revealAfterAt`) and updates listing ratings.
     *  (b) Sends 2-hour advance return reminders to customers on active rentals (FR-BKG-12).
     */
    @Scheduled(fixedRate = 1_800_000)
    public void revealBlindReviewsAndSendReturnReminders() {
        Instant now = Instant.now();

        // 5A. Reveal blind reviews older than 48h
        Query blindReviewsQuery = new Query(Criteria.where("isBlindRevealed").is(false)
                .and("revealAfterAt").lt(now));
        List<Review> toReveal = mongoTemplate.find(blindReviewsQuery, Review.class);
        Set<String> affectedListings = new HashSet<>();

        for (Review r : toReveal) {
            r.setIsBlindRevealed(true);
            mongoTemplate.save(r);
            affectedListings.add(r.getListingId());
        }
        affectedListings.forEach(engagementAndSupportService::recalculateListingReviewSummary);

        // 5B. Send 2-hour return due reminders (FR-BKG-12)
        Instant twoHoursFromNow = now.plus(Duration.ofHours(2));
        Instant ninetyMinsFromNow = now.plus(Duration.ofMinutes(90));
        Query dueSoonQuery = new Query(Criteria.where("status").is(BookingStatus.IN_PROGRESS)
                .and("schedule.requestedEndAt").gte(ninetyMinsFromNow).lte(twoHoursFromNow));
        List<Booking> dueSoonBookings = mongoTemplate.find(dueSoonQuery, Booking.class);

        for (Booking b : dueSoonBookings) {
            notificationService.notifyUser(
                    b.getCustomerId(),
                    "RETURN_DUE_IN_2_HOURS",
                    "Reminder: Return Due in 2 Hours (" + b.getBookingNumber() + ")",
                    "Need more time? Tap to request a 1-tap hourly extension if the item's calendar is free.",
                    "/customer/bookings/" + b.getId());
        }
    }

    private void ensureUnreturnedTheftDisputeAndLegalPack(Booking booking) {
        Query existingDisputeQ = new Query(Criteria.where("bookingId").is(booking.getId()));
        Dispute dispute = mongoTemplate.findOne(existingDisputeQ, Dispute.class);
        if (dispute == null) {
            Double replacementVal = booking.getListingSnapshot().getReplacementValueAtBooking() != null
                    ? booking.getListingSnapshot().getReplacementValueAtBooking()
                    : booking.getPricingSnapshot().getSecurityDepositAmount();

            dispute = Dispute.builder()
                    .disputeNumber("DSP-THEFT-" + Instant.now().toEpochMilli())
                    .bookingId(booking.getId())
                    .raisedByUserId(booking.getProviderUserId())
                    .raisedByRole("PROVIDER")
                    .counterpartyUserId(booking.getCustomerId())
                    .disputeCategory("ITEM_NOT_RETURNED_THEFT")
                    .disputedAmount(replacementVal)
                    .description("Automated escalation: Item unreturned more than 24 hours past deadline.")
                    .legalIncidentPack(Dispute.LegalIncidentPack.builder()
                            .isGenerated(true)
                            .generatedAt(Instant.now())
                            .exportPdfUrl("/api/v1/admin/disputes/" + booking.getId() + "/legal-pack.pdf")
                            .build())
                    .status(DisputeStatus.UNDER_MODERATOR_REVIEW)
                    .build();
            mongoTemplate.save(dispute);
        }
    }
}

