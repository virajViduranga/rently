package com.rently.rently_backend.service;

import com.rently.rently_backend.dto.MarketplaceDtos.*;
import com.rently.rently_backend.exception.BusinessRuleException;
import com.rently.rently_backend.exception.ResourceNotFoundException;
import com.rently.rently_backend.model.*;
import com.rently.rently_backend.model.enums.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.geo.GeoJsonPoint;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
public class BookingAndEscrowService {

    private final MongoTemplate mongoTemplate;
    private final NotificationService notificationService;
    private final EscrowLedgerService escrowLedgerService;

    /**
     * FR-BKG-05: Calculates base rental/service price, duration tiers, delivery fee,
     * platform fee, and security deposit while checking real-time stock/slot availability.
     */
    public PriceCalculationResponse calculatePriceAndAvailability(PriceCalculationRequest req) {
        Listing listing = mongoTemplate.findById(req.getListingId(), Listing.class);
        if (listing == null || listing.getPublicationStatus() != PublicationStatus.PUBLISHED) {
            throw new ResourceNotFoundException("Listing not found or unavailable.");
        }
        if (!req.getEndAt().isAfter(req.getStartAt())) {
            throw new BusinessRuleException("INVALID_DATES", "End time must be after start time.");
        }

        long totalHours = Math.max(1, Duration.between(req.getStartAt(), req.getEndAt()).toHours());
        long totalDays = Math.max(1, (long) Math.ceil(totalHours / 24.0));

        // Enforce min/max rental duration rules if configured (FR-ITEM-03)
        if (listing.getPricing().getMinRentalDurationHours() != null
                && totalHours < listing.getPricing().getMinRentalDurationHours()) {
            throw new BusinessRuleException("BELOW_MIN_DURATION",
                    "Minimum rental duration is " + listing.getPricing().getMinRentalDurationHours() + " hours.");
        }
        if (listing.getPricing().getMaxRentalDurationHours() != null
                && totalHours > listing.getPricing().getMaxRentalDurationHours()) {
            throw new BusinessRuleException("EXCEEDS_MAX_DURATION",
                    "Maximum rental duration is " + listing.getPricing().getMaxRentalDurationHours() + " hours.");
        }

        boolean available = isInventoryAndSlotAvailable(listing, req.getStartAt(), req.getEndAt(), req.getQuantity());

        double baseAmount = 0.0;
        if (StringUtils.hasText(req.getQuoteId())) {
            Quote quote = mongoTemplate.findById(req.getQuoteId(), Quote.class);
            if (quote == null || !"ACCEPTED".equals(quote.getStatus())) {
                throw new BusinessRuleException("QUOTE_NOT_ACCEPTED", "Quote must be in ACCEPTED state.");
            }
            baseAmount = quote.getTotalAmount();
        } else if (listing.getListingType() == ListingType.ITEM) {
            Double weekly = listing.getPricing().getWeeklyRate();
            Double daily = listing.getPricing().getDailyRate();
            Double hourly = listing.getPricing().getHourlyRate();

            if (totalDays >= 7 && weekly != null && weekly > 0) {
                long weeks = totalDays / 7;
                long remDays = totalDays % 7;
                baseAmount = (weeks * weekly + remDays * (daily != null ? daily : weekly / 7.0)) * req.getQuantity();
            } else if (totalHours < 8 && hourly != null && hourly > 0) {
                baseAmount = (totalHours * hourly) * req.getQuantity();
            } else {
                double effectiveDaily = daily != null ? daily : (hourly != null ? hourly * 8.0 : 0.0);
                baseAmount = (totalDays * effectiveDaily) * req.getQuantity();
            }
        } else {
            baseAmount = (listing.getPricing().getBaseServiceFee() != null
                    ? listing.getPricing().getBaseServiceFee() : 0.0) * req.getQuantity();
        }

        double deliveryFee = 0.0;
        if (req.getFulfillmentMethod() == FulfillmentMethod.HOME_DELIVERY
                && listing.getItemDetails() != null
                && listing.getItemDetails().getFulfillmentOptions() != null) {
            Listing.FulfillmentOptions fo = listing.getItemDetails().getFulfillmentOptions();
            double distKm = req.getDeliveryDistanceKm() != null ? req.getDeliveryDistanceKm() : 5.0;
            deliveryFee = (fo.getDeliveryFeeBase() != null ? fo.getDeliveryFeeBase() : 0.0)
                    + distKm * (fo.getDeliveryFeePerKm() != null ? fo.getDeliveryFeePerKm() : 0.0);
        }

        double deposit = (listing.getPricing().getSecurityDepositAmount() != null
                ? listing.getPricing().getSecurityDepositAmount() : 0.0) * req.getQuantity();
        double platformFee = Math.round((baseAmount * 0.10) * 100.0) / 100.0; // 10% platform commission
        double totalPayableNow = Math.round((baseAmount + deliveryFee + deposit) * 100.0) / 100.0;
        double netProvider = Math.round((baseAmount + deliveryFee - platformFee) * 100.0) / 100.0;

        return PriceCalculationResponse.builder()
                .listingId(listing.getId())
                .currency(listing.getPricing().getCurrency())
                .totalHours(totalHours)
                .totalDays(totalDays)
                .baseAmount(baseAmount)
                .deliveryOrTravelFee(deliveryFee)
                .platformFeeAmount(platformFee)
                .securityDepositAmount(deposit)
                .totalPayableNow(totalPayableNow)
                .estimatedProviderNetPayout(netProvider)
                .isAvailableForSelectedDates(available)
                .unavailabilityReason(available ? null : "Requested dates overlap with another confirmed booking or turnaround buffer.")
                .build();
    }

    /**
     * FR-BKG-01, FR-BKG-02: Creates a booking with an immutable ListingSnapshot & PricingSnapshot.
     * If instantBookingEnabled == true, places a 15-minute temporary slot hold and moves straight to AWAITING_PAYMENT.
     */
    @Transactional
    public Booking createBooking(String customerId, CreateBookingRequest req) {
        Listing listing = mongoTemplate.findById(req.getListingId(), Listing.class);
        if (listing == null || listing.getPublicationStatus() != PublicationStatus.PUBLISHED) {
            throw new ResourceNotFoundException("Listing not available.");
        }
        if (listing.getProviderUserId().equals(customerId)) {
            throw new BusinessRuleException("SELF_BOOKING_FORBIDDEN", "You cannot book your own listing.");
        }

        PriceCalculationRequest calcReq = new PriceCalculationRequest();
        calcReq.setListingId(req.getListingId());
        calcReq.setQuoteId(req.getQuoteId());
        calcReq.setStartAt(req.getRequestedStartAt());
        calcReq.setEndAt(req.getRequestedEndAt());
        calcReq.setQuantity(req.getQuantity());
        calcReq.setFulfillmentMethod(req.getFulfillmentMethod());

        PriceCalculationResponse calc = calculatePriceAndAvailability(calcReq);
        if (!calc.isAvailableForSelectedDates()) {
            throw new BusinessRuleException("SLOT_UNAVAILABLE", calc.getUnavailabilityReason());
        }

        boolean isInstant = Boolean.TRUE.equals(listing.getInstantBookingEnabled());
        BookingStatus initialStatus = isInstant ? BookingStatus.AWAITING_PAYMENT : BookingStatus.PENDING;
        Instant now = Instant.now();

        Booking booking = Booking.builder()
                .bookingNumber("BK-" + now.toEpochMilli())
                .bookingType(listing.getListingType())
                .customerId(customerId)
                .providerUserId(listing.getProviderUserId())
                .organizationId(listing.getOrganizationId())
                .listingId(listing.getId())
                .quoteId(req.getQuoteId())
                .quantity(req.getQuantity())
                .listingSnapshot(listing.toBookingSnapshot())
                .pricingSnapshot(Booking.PricingSnapshot.builder()
                        .currency(calc.getCurrency())
                        .subtotalAmount(calc.getBaseAmount())
                        .deliveryOrTravelFee(calc.getDeliveryOrTravelFee())
                        .securityDepositAmount(calc.getSecurityDepositAmount())
                        .platformFeeAmount(calc.getPlatformFeeAmount())
                        .totalChargeAmount(calc.getTotalPayableNow())
                        .netProviderPayoutEstimate(calc.getEstimatedProviderNetPayout())
                        .build())
                .schedule(Booking.BookingSchedule.builder()
                        .requestedStartAt(req.getRequestedStartAt())
                        .requestedEndAt(req.getRequestedEndAt())
                        .providerResponseDeadlineAt(now.plus(Duration.ofHours(2)))
                        .paymentExpiryDeadlineAt(isInstant ? now.plus(Duration.ofMinutes(15)) : null)
                        .build())
                .fulfillment(Booking.FulfillmentDetails.builder()
                        .method(req.getFulfillmentMethod())
                        .handoverAddress(req.getHandoverAddress())
                        .handoverGeo(req.getHandoverLat() != null && req.getHandoverLng() != null
                                ? new GeoJsonPoint(req.getHandoverLng(), req.getHandoverLat()) : null)
                        .build())
                .serviceTaskScope(listing.getListingType() == ListingType.SERVICE
                        ? Booking.ServiceTaskScope.builder()
                            .problemDescription(req.getProblemDescription())
                            .customerTaskMediaUrls(req.getCustomerTaskMediaUrls() != null ? req.getCustomerTaskMediaUrls() : List.of())
                            .build()
                        : null)
                .status(initialStatus)
                .build();

        booking = mongoTemplate.save(booking);

        // If Instant Booking, create a 15-minute CHECKOUT_TEMP_HOLD block so no one else snatches the slot during payment
        if (isInstant) {
            mongoTemplate.save(AvailabilityBlock.builder()
                    .listingId(listing.getId())
                    .providerUserId(listing.getProviderUserId())
                    .bookingId(booking.getId())
                    .blockType("CHECKOUT_TEMP_HOLD")
                    .quantityBlocked(booking.getQuantity())
                    .startAt(req.getRequestedStartAt())
                    .endAt(req.getRequestedEndAt())
                    .expiresAt(now.plus(Duration.ofMinutes(15)))
                    .build());
        }

        logBookingEvent(booking.getId(), "NONE", initialStatus, customerId, "CUSTOMER",
                isInstant ? "Instant booking initiated; awaiting escrow payment" : "Booking request sent to provider");

        notificationService.notifyUser(
                listing.getProviderUserId(),
                "BOOKING_REQUEST_RECEIVED",
                isInstant ? "New Instant Booking (" + booking.getBookingNumber() + ")"
                          : "New Booking Request (" + booking.getBookingNumber() + ")",
                "Requested for '" + listing.getTitle() + "'.",
                "/provider/bookings/" + booking.getId());

        return booking;
    }

    /**
     * FR-BKG-03: Provider accepts, declines, or proposes a new schedule window.
     */
    @Transactional
    public Booking handleProviderDecision(String providerUserId, String bookingId, ProviderBookingDecisionRequest req) {
        Booking booking = getBookingOrThrow(bookingId);
        if (!booking.getProviderUserId().equals(providerUserId)) {
            throw new BusinessRuleException("FORBIDDEN", "Only the listing provider can respond to this request.");
        }
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new BusinessRuleException("INVALID_STATE", "Booking is not in PENDING state.");
        }

        BookingStatus prev = booking.getStatus();
        Instant now = Instant.now();

        switch (req.getDecision().toUpperCase()) {
            case "ACCEPT" -> {
                booking.setStatus(BookingStatus.AWAITING_PAYMENT);
                booking.getSchedule().setPaymentExpiryDeadlineAt(now.plus(Duration.ofMinutes(30)));
                // Place 30-min temporary hold while customer pays
                mongoTemplate.save(AvailabilityBlock.builder()
                        .listingId(booking.getListingId())
                        .providerUserId(booking.getProviderUserId())
                        .bookingId(booking.getId())
                        .blockType("CHECKOUT_TEMP_HOLD")
                        .quantityBlocked(booking.getQuantity())
                        .startAt(booking.getSchedule().getRequestedStartAt())
                        .endAt(booking.getSchedule().getRequestedEndAt())
                        .expiresAt(now.plus(Duration.ofMinutes(30)))
                        .build());
            }
            case "DECLINE" -> booking.setStatus(BookingStatus.DECLINED);
            case "PROPOSE_NEW_TIME" -> {
                if (req.getProposedStartAt() == null || req.getProposedEndAt() == null) {
                    throw new BusinessRuleException("MISSING_PROPOSED_TIME", "Proposed start and end times are required.");
                }
                booking.getSchedule().setRequestedStartAt(req.getProposedStartAt());
                booking.getSchedule().setRequestedEndAt(req.getProposedEndAt());
                booking.getSchedule().setPaymentExpiryDeadlineAt(now.plus(Duration.ofHours(2)));
                booking.setStatus(BookingStatus.ACCEPTED);
            }
            default -> throw new BusinessRuleException("INVALID_DECISION", "Decision must be ACCEPT, DECLINE, or PROPOSE_NEW_TIME.");
        }

        booking = mongoTemplate.save(booking);
        logBookingEvent(booking.getId(), prev.name(), booking.getStatus(), providerUserId, "PROVIDER", req.getReasonOrNotes());

        notificationService.notifyUser(
                booking.getCustomerId(),
                "BOOKING_DECISION_" + req.getDecision().toUpperCase(),
                "Booking Update: " + booking.getBookingNumber(),
                "Provider responded with " + req.getDecision().toUpperCase() + ".",
                "/customer/bookings/" + booking.getId());

        return booking;
    }

    /**
     * FR-BKG-04 & FR-BKG-06: Revalidates availability immediately before capture, locks funds in Escrow,
     * records double-entry ledger entries, reveals the exact address, and generates handover QR/PIN codes.
     */
    @Transactional
    public Map<String, Object> captureEscrowPayment(String customerId, String bookingId, EscrowPaymentCaptureRequest req) {
        Booking booking = getBookingOrThrow(bookingId);
        if (!booking.getCustomerId().equals(customerId)) {
            throw new BusinessRuleException("FORBIDDEN", "Only the booking customer can complete payment.");
        }
        if (booking.getStatus() != BookingStatus.AWAITING_PAYMENT && booking.getStatus() != BookingStatus.ACCEPTED) {
            throw new BusinessRuleException("INVALID_STATE", "Booking is not awaiting payment.");
        }

        // Idempotency check
        Payment existingPayment = mongoTemplate.findOne(
                new Query(Criteria.where("pspIdempotencyKey").is(req.getIdempotencyKey())), Payment.class);
        if (existingPayment != null) {
            return Map.of("bookingNumber", booking.getBookingNumber(), "status", booking.getStatus(), "paymentId", existingPayment.getId());
        }

        Listing listing = mongoTemplate.findById(booking.getListingId(), Listing.class);
        if (listing == null) {
            throw new ResourceNotFoundException("Listing not found.");
        }

        // Remove this booking's own temp hold before checking for conflicting blocks from other users
        mongoTemplate.remove(new Query(Criteria.where("bookingId").is(booking.getId())
                .and("blockType").is("CHECKOUT_TEMP_HOLD")), AvailabilityBlock.class);

        // FR-BKG-04 Mandatory availability recheck right before payment capture
        if (!isInventoryAndSlotAvailable(listing, booking.getSchedule().getRequestedStartAt(),
                booking.getSchedule().getRequestedEndAt(), booking.getQuantity())) {
            booking.setStatus(BookingStatus.EXPIRED);
            mongoTemplate.save(booking);
            logBookingEvent(booking.getId(), "AWAITING_PAYMENT", BookingStatus.EXPIRED, "SYSTEM", "SYSTEM_TIMER",
                    "Availability recheck failed right before payment capture");
            throw new BusinessRuleException("SLOT_TAKEN",
                    "This item/slot was just reserved by another customer. Your card was not charged.");
        }

        // Lock confirmed calendar block including post-rental turnaround buffer (FR-ITEM-05, FR-ITEM-06, FR-SVC-05)
        int bufferMins = listing.getListingType() == ListingType.ITEM && listing.getItemDetails() != null
                ? Optional.ofNullable(listing.getItemDetails().getTurnaroundBufferMinutes()).orElse(60)
                : (listing.getServiceDetails() != null
                    ? Optional.ofNullable(listing.getServiceDetails().getBufferMinutesAfterService()).orElse(30) : 30);

        mongoTemplate.save(AvailabilityBlock.builder()
                .listingId(listing.getId())
                .providerUserId(listing.getProviderUserId())
                .bookingId(booking.getId())
                .blockType("CONFIRMED_BOOKING")
                .quantityBlocked(booking.getQuantity())
                .startAt(booking.getSchedule().getRequestedStartAt())
                .endAt(booking.getSchedule().getRequestedEndAt().plus(Duration.ofMinutes(bufferMins)))
                .notes("Reserved for " + booking.getBookingNumber() + " (includes " + bufferMins + "m buffer)")
                .build());

        // Decrement available stock counter on ITEM listing if applicable
        if (listing.getListingType() == ListingType.ITEM && listing.getItemDetails() != null) {
            int avail = Optional.ofNullable(listing.getItemDetails().getAvailableStockQuantity()).orElse(1);
            listing.getItemDetails().setAvailableStockQuantity(Math.max(0, avail - booking.getQuantity()));
            mongoTemplate.save(listing);
        }

        // Record Payment
        double totalCharge = booking.getPricingSnapshot().getTotalChargeAmount();
        double depositPortion = booking.getPricingSnapshot().getSecurityDepositAmount();
        double rentalPortion = totalCharge - depositPortion;

        Payment payment = Payment.builder()
                .bookingId(booking.getId())
                .customerId(customerId)
                .paymentPurpose("INITIAL_BOOKING_AND_DEPOSIT")
                .amount(totalCharge)
                .rentalOrServicePortion(rentalPortion)
                .depositPortion(depositPortion)
                .currency(booking.getPricingSnapshot().getCurrency())
                .paymentMethod(req.getPaymentMethod())
                .pspName("INTERNAL_WALLET")
                .pspTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .pspIdempotencyKey(req.getIdempotencyKey())
                .cardMaskedLast4(req.getCardLast4())
                .escrowState(EscrowState.HELD_IN_ESCROW)
                .status(PaymentStatus.CAPTURED)
                .capturedAt(Instant.now())
                .build();
        payment = mongoTemplate.save(payment);

        escrowLedgerService.recordEntry(
                booking.getId(), payment.getId(), null, null, null,
                "ESCROW_LOCK", "CUSTOMER_PAYMENT_GATEWAY", "PLATFORM_ESCROW_HOLD",
                rentalPortion, payment.getCurrency(), customerId);

        if (depositPortion > 0) {
            Deposit deposit = Deposit.builder()
                    .bookingId(booking.getId())
                    .customerId(customerId)
                    .providerUserId(booking.getProviderUserId())
                    .paymentId(payment.getId())
                    .currency(payment.getCurrency())
                    .heldAmount(depositPortion)
                    .status(DepositStatus.ACTIVE_IN_ESCROW)
                    .build();
            mongoTemplate.save(deposit);

            escrowLedgerService.recordEntry(
                    booking.getId(), payment.getId(), null, null, null,
                    "DEPOSIT_LOCK", "CUSTOMER_PAYMENT_GATEWAY", "PLATFORM_DEPOSIT_ESCROW",
                    depositPortion, payment.getCurrency(), customerId);
        }

        // Generate 4-digit start & return PINs (FR-FUL-03)
        String startPin = String.format("%04d", new Random().nextInt(9000) + 1000);
        String returnPin = String.format("%04d", new Random().nextInt(9000) + 1000);

        booking.getFulfillment().setHandoverAddress(listing.getLocation().getAddressLine());
        booking.getFulfillment().setHandoverVerification(Booking.HandoverVerification.builder()
                .startQrTokenHash(sha256(booking.getId() + ":" + startPin))
                .startPinHash(sha256(startPin))
                .returnQrTokenHash(sha256(booking.getId() + ":" + returnPin))
                .returnPinHash(sha256(returnPin))
                .build());

        BookingStatus prev = booking.getStatus();
        booking.setStatus(BookingStatus.CONFIRMED);
        mongoTemplate.save(booking);

        logBookingEvent(booking.getId(), prev.name(), BookingStatus.CONFIRMED, customerId, "CUSTOMER",
                "Escrow & deposit locked; handover PINs generated");

        notificationService.notifyUser(
                booking.getProviderUserId(),
                "BOOKING_CONFIRMED",
                "Booking Confirmed & Paid (" + booking.getBookingNumber() + ")",
                "Funds are secured in Escrow. Prepare for handover/service.",
                "/provider/bookings/" + booking.getId());

        return Map.of(
                "bookingId", booking.getId(),
                "bookingNumber", booking.getBookingNumber(),
                "status", booking.getStatus(),
                "exactHandoverAddress", Optional.ofNullable(listing.getLocation().getAddressLine()).orElse(""),
                "handoverStartPin", startPin,
                "returnPin", returnPin
        );
    }

    /**
     * FR-ITEM-07, FR-FUL-01, FR-FUL-03, FR-FUL-04: Pre-use condition verification + QR/PIN scan.
     */
    @Transactional
    public Booking verifyHandoverAndStart(String actorUserId, String bookingId, HandoverStartRequest req) {
        Booking booking = getBookingOrThrow(bookingId);
        if (booking.getStatus() != BookingStatus.CONFIRMED && booking.getStatus() != BookingStatus.READY_FOR_PICKUP) {
            throw new BusinessRuleException("INVALID_STATE", "Booking must be CONFIRMED or READY_FOR_PICKUP to start.");
        }

        String providedHash = sha256(req.getQrOrPinCode());
        Booking.HandoverVerification hv = booking.getFulfillment().getHandoverVerification();
        if (hv == null || (!providedHash.equals(hv.getStartPinHash()) && !providedHash.equals(hv.getStartQrTokenHash()))) {
            throw new BusinessRuleException("INVALID_HANDOVER_CODE", "Invalid handover QR or 4-digit PIN code.");
        }

        HandoverInspection inspection = HandoverInspection.builder()
                .bookingId(booking.getId())
                .listingId(booking.getListingId())
                .stage(booking.getBookingType() == ListingType.ITEM
                        ? InspectionStage.PRE_HANDOVER_ITEM_CHECK : InspectionStage.SERVICE_BEFORE_WORK)
                .submittedByUserId(actorUserId)
                .submittedByRole(actorUserId.equals(booking.getCustomerId()) ? "CUSTOMER" : "PROVIDER")
                .workingTestPassed(req.getWorkingTestPassed())
                .accessoriesChecklist(req.getAccessoriesChecklist())
                .preExistingDamageNotes(req.getPreExistingDamageNotes())
                .mediaProof(req.getMediaProof())
                .counterpartyAcknowledgement(HandoverInspection.CounterpartyAcknowledgement.builder()
                        .status("APPROVED")
                        .acknowledgedByUserId(actorUserId)
                        .acknowledgedAt(Instant.now())
                        .build())
                .build();
        mongoTemplate.save(inspection);

        BookingStatus prev = booking.getStatus();
        booking.setStatus(BookingStatus.IN_PROGRESS);
        booking.getSchedule().setActualHandoverStartedAt(Instant.now());
        hv.setStartVerifiedAt(Instant.now());
        booking = mongoTemplate.save(booking);

        logBookingEvent(booking.getId(), prev.name(), BookingStatus.IN_PROGRESS, actorUserId, "USER",
                "Condition photos logged & handover code verified");

        return booking;
    }

    /**
     * Edge Case: Customer rejects item at handover (broken/wrong model) or service price mismatch -> 100% instant refund.
     */
    @Transactional
    public Booking rejectAtHandover(String customerId, String bookingId, RejectAtHandoverRequest req) {
        Booking booking = getBookingOrThrow(bookingId);
        if (!booking.getCustomerId().equals(customerId) || !booking.canCustomerRejectAtHandover()) {
            throw new BusinessRuleException("CANNOT_REJECT", "Booking can only be rejected at handover before active use.");
        }

        mongoTemplate.save(HandoverInspection.builder()
                .bookingId(booking.getId())
                .listingId(booking.getListingId())
                .stage(InspectionStage.PRE_HANDOVER_ITEM_CHECK)
                .submittedByUserId(customerId)
                .submittedByRole("CUSTOMER")
                .workingTestPassed(false)
                .preExistingDamageNotes("REJECTED AT HANDOVER (" + req.getReasonCode() + "): " + req.getDescription())
                .mediaProof(req.getProofMedia())
                .build());

        BookingStatus prev = booking.getStatus();
        booking.setStatus(BookingStatus.REJECTED_AT_HANDOVER);
        booking.setCancellationMeta(Booking.CancellationMeta.builder()
                .cancelledByRole("CUSTOMER")
                .reasonCode(req.getReasonCode())
                .notes(req.getDescription())
                .cancelledAt(Instant.now())
                .build());
        booking = mongoTemplate.save(booking);

        // Release calendar block & restore stock
        releaseCalendarBlockAndRestoreStock(booking);

        // Process 100% full refund of both rental fee and security deposit
        issueFullCustomerRefund(booking, "REJECTED_AT_HANDOVER_100_PCT", "SYSTEM_AUTO", null);

        logBookingEvent(booking.getId(), prev.name(), BookingStatus.REJECTED_AT_HANDOVER, customerId, "CUSTOMER", req.getDescription());
        return booking;
    }

    /**
     * Edge Case: Mid-rental mechanical breakdown -> pauses the billing clock.
     */
    @Transactional
    public Booking reportMidRentalBreakdown(String customerId, String bookingId, String description, List<HandoverInspection.MediaProofItem> media) {
        Booking booking = getBookingOrThrow(bookingId);
        if (!booking.getCustomerId().equals(customerId) || booking.getStatus() != BookingStatus.IN_PROGRESS) {
            throw new BusinessRuleException("INVALID_STATE", "Breakdown can only be reported while booking is IN_PROGRESS.");
        }

        mongoTemplate.save(HandoverInspection.builder()
                .bookingId(booking.getId())
                .listingId(booking.getListingId())
                .stage(InspectionStage.MID_RENTAL_BREAKDOWN_PROOF)
                .submittedByUserId(customerId)
                .submittedByRole("CUSTOMER")
                .workingTestPassed(false)
                .preExistingDamageNotes(description)
                .mediaProof(media)
                .build());

        BookingStatus prev = booking.getStatus();
        booking.setStatus(BookingStatus.PAUSED_BREAKDOWN);
        booking.getSchedule().setPausedAt(Instant.now());
        booking = mongoTemplate.save(booking);

        logBookingEvent(booking.getId(), prev.name(), BookingStatus.PAUSED_BREAKDOWN, customerId, "CUSTOMER", description);
        notificationService.notifyUser(
                booking.getProviderUserId(),
                "MID_RENTAL_BREAKDOWN",
                "Urgent: Breakdown Reported on " + booking.getBookingNumber(),
                "The rental timer is paused. Review the customer's video proof to arrange a swap or refund.",
                "/provider/bookings/" + booking.getId());

        return booking;
    }

    /**
     * FR-BKG-07: Extends an active rental or reschedules an upcoming booking if the calendar is free.
     */
    @Transactional
    public Booking requestExtensionOrReschedule(String userId, String bookingId, BookingChangeOrExtendRequest req) {
        Booking booking = getBookingOrThrow(bookingId);
        Listing listing = mongoTemplate.findById(booking.getListingId(), Listing.class);
        if (listing == null) throw new ResourceNotFoundException("Listing not found.");

        Instant currentEnd = booking.getSchedule().getRequestedEndAt();
        if (!req.getNewEndAt().isAfter(currentEnd)) {
            throw new BusinessRuleException("INVALID_EXTENSION", "New end time must be after current end time.");
        }

        // Check if another booking blocks the extension window
        Query overlapQ = new Query(Criteria.where("listingId").is(listing.getId())
                .and("bookingId").ne(booking.getId())
                .and("startAt").lt(req.getNewEndAt())
                .and("endAt").gt(currentEnd));
        if (mongoTemplate.exists(overlapQ, AvailabilityBlock.class)) {
            throw new BusinessRuleException("EXTENSION_CONFLICT",
                    "Cannot extend because another customer has booked the next time slot.");
        }

        long extraHours = Math.max(1, Duration.between(currentEnd, req.getNewEndAt()).toHours());
        double hourlyRate = booking.getListingSnapshot().getPricingAtBooking().getHourlyRate() != null
                ? booking.getListingSnapshot().getPricingAtBooking().getHourlyRate()
                : (booking.getListingSnapshot().getPricingAtBooking().getDailyRate() != null
                    ? booking.getListingSnapshot().getPricingAtBooking().getDailyRate() / 8.0 : 0.0);
        double additionalCharge = Math.round((extraHours * hourlyRate * booking.getQuantity()) * 100.0) / 100.0;

        booking.getSchedule().getExtensionHistory().add(Booking.ExtensionItem.builder()
                .previousEndAt(currentEnd)
                .newEndAt(req.getNewEndAt())
                .additionalCharge(additionalCharge)
                .approvedAt(Instant.now())
                .build());
        booking.getSchedule().setRequestedEndAt(req.getNewEndAt());
        booking.getPricingSnapshot().setExtensionFeeTotal(
                booking.getPricingSnapshot().getExtensionFeeTotal() + additionalCharge);
        booking.getPricingSnapshot().setTotalChargeAmount(
                booking.getPricingSnapshot().getTotalChargeAmount() + additionalCharge);

        // If booking was OVERDUE, extending brings it back to IN_PROGRESS
        if (booking.getStatus() == BookingStatus.OVERDUE) {
            booking.setStatus(BookingStatus.IN_PROGRESS);
        }

        return mongoTemplate.save(booking);
    }

    /**
     * FR-FUL-02 & FR-FUL-04: Marks item returned or service finished and starts the 2-hour auto-release countdown.
     */
    @Transactional
    public Booking markReturnOrServiceComplete(String actorUserId, String bookingId, ReturnOrCompleteRequest req) {
        Booking booking = getBookingOrThrow(bookingId);
        if (booking.getStatus() != BookingStatus.IN_PROGRESS && booking.getStatus() != BookingStatus.OVERDUE) {
            throw new BusinessRuleException("INVALID_STATE", "Booking must be IN_PROGRESS or OVERDUE.");
        }

        mongoTemplate.save(HandoverInspection.builder()
                .bookingId(booking.getId())
                .listingId(booking.getListingId())
                .stage(booking.getBookingType() == ListingType.ITEM
                        ? InspectionStage.POST_RETURN_ITEM_CHECK : InspectionStage.SERVICE_AFTER_WORK)
                .submittedByUserId(actorUserId)
                .submittedByRole(actorUserId.equals(booking.getCustomerId()) ? "CUSTOMER" : "PROVIDER")
                .preExistingDamageNotes(req.getConditionOrCompletionNotes())
                .mediaProof(req.getPostConditionMedia())
                .build());

        Instant autoReleaseAt = Instant.now().plus(Duration.ofHours(2)); // 2-hour inspection window
        BookingStatus prev = booking.getStatus();
        booking.setStatus(BookingStatus.RETURN_PENDING);
        booking.getSchedule().setActualReturnedOrCompletedAt(Instant.now());
        booking.getSchedule().setInspectionWindowExpiresAt(autoReleaseAt);
        booking = mongoTemplate.save(booking);

        // Update Deposit autoReleaseScheduledAt so the background cron worker tracks it
        Deposit deposit = mongoTemplate.findOne(new Query(Criteria.where("bookingId").is(booking.getId())), Deposit.class);
        if (deposit != null) {
            deposit.setAutoReleaseScheduledAt(autoReleaseAt);
            mongoTemplate.save(deposit);
        }

        logBookingEvent(booking.getId(), prev.name(), BookingStatus.RETURN_PENDING, actorUserId, "USER",
                "Marked returned/completed; 2-hour inspection window started");

        String notifyTarget = actorUserId.equals(booking.getCustomerId())
                ? booking.getProviderUserId() : booking.getCustomerId();
        notificationService.notifyUser(
                notifyTarget,
                "INSPECTION_WINDOW_CLOSING",
                "Action Needed: Confirm Return/Completion (" + booking.getBookingNumber() + ")",
                "Please inspect and confirm within 2 hours, or escrow will auto-complete.",
                "/bookings/" + booking.getId());

        return booking;
    }

    /**
     * FR-FUL-02 & FR-FUL-06: Finalizes completion, calculates any late return penalty,
     * releases remaining deposit to Customer, and queues Provider Payout (or opens a Dispute if damage claimed).
     */
    @Transactional
    public Booking finalizeCompletionOrOpenDispute(
            String actorUserId, String bookingId, ConfirmCompletionOrClaimDamageRequest req, boolean triggeredByAutoTimer) {

        Booking booking = getBookingOrThrow(bookingId);
        if (booking.getStatus() != BookingStatus.RETURN_PENDING && booking.getStatus() != BookingStatus.IN_PROGRESS) {
            throw new BusinessRuleException("INVALID_STATE", "Booking is not awaiting completion confirmation.");
        }

        // Calculate any overtime/late-return penalty (FR-FUL-06)
        double lateFee = calculateFinalLatePenalty(booking);
        booking.getPricingSnapshot().setLatePenaltyTotal(lateFee);

        if (Boolean.TRUE.equals(req.getAllGoodReleaseDeposit())) {
            BookingStatus prev = booking.getStatus();
            booking.setStatus(BookingStatus.COMPLETED);
            booking = mongoTemplate.save(booking);

            releaseCalendarBlockAndRestoreStock(booking);

            // Settle Deposit (deducting any late fee if applicable)
            Deposit deposit = mongoTemplate.findOne(new Query(Criteria.where("bookingId").is(booking.getId())), Deposit.class);
            double heldDeposit = deposit != null ? deposit.getHeldAmount() : booking.getPricingSnapshot().getSecurityDepositAmount();
            double lateDeductionFromDeposit = Math.min(heldDeposit, lateFee);
            double customerDepositRefund = Math.max(0.0, heldDeposit - lateDeductionFromDeposit);

            if (deposit != null) {
                deposit.setDeductedForLateFee(lateDeductionFromDeposit);
                deposit.setRefundedToCustomerAmount(customerDepositRefund);
                deposit.setStatus(DepositStatus.RELEASED_TO_CUSTOMER);
                deposit.setReleasedAt(Instant.now());
                mongoTemplate.save(deposit);
            }

            if (customerDepositRefund > 0) {
                Refund refund = mongoTemplate.save(Refund.builder()
                        .bookingId(booking.getId())
                        .depositId(deposit != null ? deposit.getId() : null)
                        .customerId(booking.getCustomerId())
                        .amount(customerDepositRefund)
                        .currency(booking.getPricingSnapshot().getCurrency())
                        .reason(lateDeductionFromDeposit > 0 ? "DEPOSIT_PARTIAL_AFTER_DEDUCTION" : "DEPOSIT_RETURN_CLEAN")
                        .initiatedByRole(triggeredByAutoTimer ? "SYSTEM_AUTO" : "PROVIDER")
                        .initiatedByUserId(actorUserId)
                        .status("PROCESSED")
                        .processedAt(Instant.now())
                        .build());

                escrowLedgerService.recordEntry(
                        booking.getId(), null, refund.getId(), null, null,
                        "DEPOSIT_RELEASE_TO_CUSTOMER", "PLATFORM_DEPOSIT_ESCROW", "CUSTOMER_WALLET_OR_CARD",
                        customerDepositRefund, booking.getPricingSnapshot().getCurrency(), actorUserId);
            }

            // Queue Provider Payout
            double providerGross = booking.getPricingSnapshot().getSubtotalAmount()
                    + booking.getPricingSnapshot().getDeliveryOrTravelFee()
                    + lateDeductionFromDeposit;
            double commission = booking.getPricingSnapshot().getPlatformFeeAmount();
            double providerNet = Math.max(0.0, providerGross - commission);

            Payout payout = mongoTemplate.save(Payout.builder()
                    .providerUserId(booking.getProviderUserId())
                    .organizationId(booking.getOrganizationId())
                    .bookingIds(List.of(booking.getId()))
                    .payoutType("STANDARD_EARNINGS")
                    .currency(booking.getPricingSnapshot().getCurrency())
                    .grossAmount(providerGross)
                    .platformCommission(commission)
                    .netPayoutAmount(providerNet)
                    .status("QUEUED")
                    .build());

            escrowLedgerService.recordEntry(
                    booking.getId(), null, null, payout.getId(), null,
                    "EARNINGS_RELEASE_TO_PROVIDER", "PLATFORM_ESCROW_HOLD", "PROVIDER_PAYABLE_WALLET",
                    providerNet, booking.getPricingSnapshot().getCurrency(), actorUserId);

            escrowLedgerService.recordEntry(
                    booking.getId(), null, null, payout.getId(), null,
                    "PLATFORM_COMMISSION_REVENUE", "PLATFORM_ESCROW_HOLD", "PLATFORM_REVENUE_ACCOUNT",
                    commission, booking.getPricingSnapshot().getCurrency(), actorUserId);

            // Increment completedBookingsCount on both users' TrustProfiles
            incrementCompletedBookingCounter(booking.getCustomerId());
            incrementCompletedBookingCounter(booking.getProviderUserId());

            logBookingEvent(booking.getId(), prev.name(), BookingStatus.COMPLETED, actorUserId,
                    triggeredByAutoTimer ? "SYSTEM_TIMER" : "USER",
                    triggeredByAutoTimer
                            ? "Auto-completed after 2-hour inspection window expired; deposit released"
                            : "Return/service confirmed; deposit released & payout queued");

            notificationService.notifyUser(
                    booking.getCustomerId(),
                    "DEPOSIT_RELEASED",
                    "Booking Completed & Deposit Released (" + booking.getBookingNumber() + ")",
                    "Your security deposit of " + booking.getPricingSnapshot().getCurrency() + " "
                            + customerDepositRefund + " has been released.",
                    "/customer/bookings/" + booking.getId());

            return booking;
        } else {
            // Damage or quality issue claimed -> freeze only the disputed amount and open Dispute
            double claimed = Optional.ofNullable(req.getClaimedDeductionAmount()).orElse(0.0);
            Deposit deposit = mongoTemplate.findOne(new Query(Criteria.where("bookingId").is(booking.getId())), Deposit.class);
            if (deposit != null) {
                double freezeAmt = Math.min(deposit.getHeldAmount(), claimed);
                deposit.setFrozenDisputedAmount(freezeAmt);
                deposit.setStatus(freezeAmt < deposit.getHeldAmount()
                        ? DepositStatus.PARTIALLY_FROZEN_DISPUTE : DepositStatus.FULLY_FROZEN_DISPUTE);
                mongoTemplate.save(deposit);
            }

            BookingStatus prev = booking.getStatus();
            booking.setStatus(BookingStatus.DISPUTED);
            booking = mongoTemplate.save(booking);

            HandoverInspection preCheck = mongoTemplate.findOne(
                    new Query(Criteria.where("bookingId").is(booking.getId())
                            .and("stage").in(InspectionStage.PRE_HANDOVER_ITEM_CHECK, InspectionStage.SERVICE_BEFORE_WORK)),
                    HandoverInspection.class);
            HandoverInspection postCheck = mongoTemplate.findOne(
                    new Query(Criteria.where("bookingId").is(booking.getId())
                            .and("stage").in(InspectionStage.POST_RETURN_ITEM_CHECK, InspectionStage.SERVICE_AFTER_WORK)),
                    HandoverInspection.class);

            Dispute dispute = Dispute.builder()
                    .disputeNumber("DSP-" + Instant.now().toEpochMilli())
                    .bookingId(booking.getId())
                    .depositId(deposit != null ? deposit.getId() : null)
                    .raisedByUserId(actorUserId)
                    .raisedByRole(actorUserId.equals(booking.getProviderUserId()) ? "PROVIDER" : "CUSTOMER")
                    .counterpartyUserId(actorUserId.equals(booking.getProviderUserId())
                            ? booking.getCustomerId() : booking.getProviderUserId())
                    .disputeCategory(booking.getBookingType() == ListingType.ITEM
                            ? "ITEM_DAMAGED_BY_CUSTOMER" : "SERVICE_INCOMPLETE_OR_POOR_QUALITY")
                    .disputedAmount(claimed)
                    .description(req.getDamageOrIssueDescription())
                    .evidenceBundle(Dispute.EvidenceBundle.builder()
                            .preHandoverInspectionId(preCheck != null ? preCheck.getId() : null)
                            .postReturnInspectionId(postCheck != null ? postCheck.getId() : null)
                            .build())
                    .status(DisputeStatus.OPEN_AWAITING_COUNTERPARTY)
                    .build();
            mongoTemplate.save(dispute);

            logBookingEvent(booking.getId(), prev.name(), BookingStatus.DISPUTED, actorUserId, "USER",
                    "Dispute raised: " + req.getDamageOrIssueDescription());

            return booking;
        }
    }

    /**
     * FR-BKG-08: Policy-aware cancellation calculator (FLEXIBLE_2H, MODERATE_12H, STRICT_24H).
     */
    @Transactional
    public Booking cancelBookingWithPolicy(String actorUserId, String bookingId, String reasonCode, String notes) {
        Booking booking = getBookingOrThrow(bookingId);
        if (List.of(BookingStatus.IN_PROGRESS, BookingStatus.COMPLETED, BookingStatus.CANCELLED).contains(booking.getStatus())) {
            throw new BusinessRuleException("CANNOT_CANCEL", "Booking in status " + booking.getStatus() + " cannot be cancelled.");
        }

        boolean cancelledByCustomer = actorUserId.equals(booking.getCustomerId());
        BookingStatus prev = booking.getStatus();

        // If escrow was already captured, compute refund percentage per snapshot cancellation policy
        if (prev == BookingStatus.CONFIRMED || prev == BookingStatus.READY_FOR_PICKUP) {
            double deposit = booking.getPricingSnapshot().getSecurityDepositAmount();
            double rentalFee = booking.getPricingSnapshot().getSubtotalAmount()
                    + booking.getPricingSnapshot().getDeliveryOrTravelFee();

            double rentalRefundRatio = 1.0; // Provider cancellation always gives customer 100% refund
            if (cancelledByCustomer) {
                long hoursUntilStart = Duration.between(Instant.now(), booking.getSchedule().getRequestedStartAt()).toHours();
                CancellationPolicy policy = booking.getListingSnapshot().getCancellationPolicyAtBooking();
                int freeCancelThresholdHours = switch (policy != null ? policy : CancellationPolicy.FLEXIBLE_2H) {
                    case FLEXIBLE_2H -> 2;
                    case MODERATE_12H -> 12;
                    case STRICT_24H -> 24;
                };
                if (hoursUntilStart < freeCancelThresholdHours) {
                    rentalRefundRatio = 0.70; // 30% late-cancellation compensation to provider, 70% refunded (+ 100% deposit)
                }
            }

            double customerRefundTotal = Math.round(((rentalFee * rentalRefundRatio) + deposit) * 100.0) / 100.0;
            double providerCompensation = Math.round((rentalFee * (1.0 - rentalRefundRatio)) * 100.0) / 100.0;

            mongoTemplate.save(Refund.builder()
                    .bookingId(booking.getId())
                    .customerId(booking.getCustomerId())
                    .amount(customerRefundTotal)
                    .currency(booking.getPricingSnapshot().getCurrency())
                    .reason("EARLY_CANCELLATION")
                    .initiatedByRole(cancelledByCustomer ? "CUSTOMER" : "PROVIDER")
                    .initiatedByUserId(actorUserId)
                    .status("PROCESSED")
                    .processedAt(Instant.now())
                    .build());

            if (providerCompensation > 0) {
                mongoTemplate.save(Payout.builder()
                        .providerUserId(booking.getProviderUserId())
                        .bookingIds(List.of(booking.getId()))
                        .payoutType("NO_SHOW_COMPENSATION")
                        .currency(booking.getPricingSnapshot().getCurrency())
                        .grossAmount(providerCompensation)
                        .platformCommission(0.0)
                        .netPayoutAmount(providerCompensation)
                        .status("QUEUED")
                        .build());
            }
        }

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancellationMeta(Booking.CancellationMeta.builder()
                .cancelledByRole(cancelledByCustomer ? "CUSTOMER" : "PROVIDER")
                .reasonCode(reasonCode)
                .notes(notes)
                .cancelledAt(Instant.now())
                .build());
        booking = mongoTemplate.save(booking);

        releaseCalendarBlockAndRestoreStock(booking);
        logBookingEvent(booking.getId(), prev.name(), BookingStatus.CANCELLED, actorUserId,
                cancelledByCustomer ? "CUSTOMER" : "PROVIDER", notes);

        return booking;
    }

    // --- Internal Helper Methods ---

    public boolean isInventoryAndSlotAvailable(Listing listing, Instant start, Instant end, int requestedQty) {
        Query q = new Query(Criteria.where("listingId").is(listing.getId())
                .and("startAt").lt(end)
                .and("endAt").gt(start));
        List<AvailabilityBlock> overlapping = mongoTemplate.find(q, AvailabilityBlock.class);
        int blockedQty = overlapping.stream().mapToInt(AvailabilityBlock::getQuantityBlocked).sum();
        int totalStock = listing.getListingType() == ListingType.ITEM && listing.getItemDetails() != null
                && listing.getItemDetails().getTotalStockQuantity() != null
                ? listing.getItemDetails().getTotalStockQuantity() : 1;
        return (totalStock - blockedQty) >= requestedQty;
    }

    public void releaseCalendarBlockAndRestoreStock(Booking booking) {
        mongoTemplate.remove(new Query(Criteria.where("bookingId").is(booking.getId())), AvailabilityBlock.class);
        if (booking.getBookingType() == ListingType.ITEM) {
            Listing listing = mongoTemplate.findById(booking.getListingId(), Listing.class);
            if (listing != null && listing.getItemDetails() != null) {
                int total = Optional.ofNullable(listing.getItemDetails().getTotalStockQuantity()).orElse(1);
                int avail = Optional.ofNullable(listing.getItemDetails().getAvailableStockQuantity()).orElse(0);
                listing.getItemDetails().setAvailableStockQuantity(Math.min(total, avail + booking.getQuantity()));
                mongoTemplate.save(listing);
            }
        }
    }

    public void issueFullCustomerRefund(Booking booking, String reason, String role, String actorUserId) {
        double total = booking.getPricingSnapshot().getTotalChargeAmount();
        Refund refund = mongoTemplate.save(Refund.builder()
                .bookingId(booking.getId())
                .customerId(booking.getCustomerId())
                .amount(total)
                .currency(booking.getPricingSnapshot().getCurrency())
                .reason(reason)
                .initiatedByRole(role)
                .initiatedByUserId(actorUserId)
                .status("PROCESSED")
                .processedAt(Instant.now())
                .build());

        Deposit deposit = mongoTemplate.findOne(new Query(Criteria.where("bookingId").is(booking.getId())), Deposit.class);
        if (deposit != null) {
            deposit.setRefundedToCustomerAmount(deposit.getHeldAmount());
            deposit.setStatus(DepositStatus.RELEASED_TO_CUSTOMER);
            deposit.setReleasedAt(Instant.now());
            mongoTemplate.save(deposit);
        }

        escrowLedgerService.recordEntry(
                booking.getId(), null, refund.getId(), null, null,
                "DEPOSIT_RELEASE_TO_CUSTOMER", "PLATFORM_ESCROW_HOLD", "CUSTOMER_WALLET_OR_CARD",
                total, booking.getPricingSnapshot().getCurrency(), actorUserId);
    }

    private double calculateFinalLatePenalty(Booking booking) {
        if (booking.getSchedule() == null || booking.getSchedule().getRequestedEndAt() == null) return 0.0;
        Instant endDeadline = booking.getSchedule().getRequestedEndAt();
        Instant actualReturn = booking.getSchedule().getActualReturnedOrCompletedAt() != null
                ? booking.getSchedule().getActualReturnedOrCompletedAt() : Instant.now();

        // Allow 15-minute grace period before charging late fees
        if (actualReturn.isBefore(endDeadline.plus(Duration.ofMinutes(15)))) {
            return 0.0;
        }
        long overdueHours = Math.max(1, Duration.between(endDeadline, actualReturn).toHours());
        double rate = booking.getListingSnapshot() != null
                && booking.getListingSnapshot().getPricingAtBooking() != null
                && booking.getListingSnapshot().getPricingAtBooking().getLateFeePerHour() != null
                ? booking.getListingSnapshot().getPricingAtBooking().getLateFeePerHour() : 0.0;
        return Math.round((overdueHours * rate * booking.getQuantity()) * 100.0) / 100.0;
    }

    private void incrementCompletedBookingCounter(String userId) {
        User u = mongoTemplate.findById(userId, User.class);
        if (u != null && u.getTrustProfile() != null) {
            u.getTrustProfile().setCompletedBookingsCount(u.getTrustProfile().getCompletedBookingsCount() + 1);
            u.getTrustProfile().setTrustScore(Math.min(100.0, u.getTrustProfile().getTrustScore() + 1.5));
            mongoTemplate.save(u);
        }
    }

    public void logBookingEvent(String bookingId, String from, BookingStatus to, String actorId, String actorType, String reason) {
        mongoTemplate.save(BookingEvent.builder()
                .bookingId(bookingId)
                .fromStatus(from)
                .toStatus(to)
                .actorUserId(actorId)
                .actorType(actorType)
                .reason(reason)
                .build());
    }

    private Booking getBookingOrThrow(String id) {
        Booking b = mongoTemplate.findById(id, Booking.class);
        if (b == null) throw new ResourceNotFoundException("Booking not found.");
        return b;
    }

    private String sha256(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return Base64.getEncoder().encodeToString(md.digest(input.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}

