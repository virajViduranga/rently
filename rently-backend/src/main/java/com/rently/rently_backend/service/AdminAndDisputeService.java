package com.rently.rently_backend.service;

import com.rently.rently_backend.dto.MarketplaceDtos.*;
import com.rently.rently_backend.exception.BusinessRuleException;
import com.rently.rently_backend.exception.ResourceNotFoundException;
import com.rently.rently_backend.model.*;
import com.rently.rently_backend.model.enums.*;
import com.rently.rently_backend.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminAndDisputeService {

    private final MongoTemplate mongoTemplate;
    private final EscrowLedgerService escrowLedgerService;
    private final NotificationService notificationService;
    private final BookingAndEscrowService bookingAndEscrowService;

    /**
     * FR-ADM-06 & FR-SUP-04: Resolves a dispute with granular escrow splitting,
     * updates the Deposit & Booking status, issues strikes if warranted, and writes an AuditLog.
     */
    @Transactional
    public Dispute resolveDisputeWithGranularSplit(
            UserPrincipal adminPrincipal, String disputeId, ResolveDisputeRequest req) {

        Dispute dispute = mongoTemplate.findById(disputeId, Dispute.class);
        if (dispute == null) throw new ResourceNotFoundException("Dispute not found.");
        if (dispute.getStatus() == DisputeStatus.RESOLVED) {
            throw new BusinessRuleException("ALREADY_RESOLVED", "Dispute is already resolved.");
        }

        Booking booking = mongoTemplate.findById(dispute.getBookingId(), Booking.class);
        if (booking == null) throw new ResourceNotFoundException("Associated booking not found.");

        dispute.setResolution(Dispute.DisputeResolution.builder()
                .outcome(req.getOutcome())
                .customerRefundAmount(req.getCustomerRefundAmount())
                .providerPayoutAmount(req.getProviderPayoutAmount())
                .platformFeeRetainedAmount(req.getPlatformFeeRetainedAmount())
                .strikeIssuedToUserId(req.getStrikeIssuedToUserId())
                .resolvedByAdminId(adminPrincipal.getUserId())
                .justificationSummary(req.getJustificationSummary())
                .resolvedAt(Instant.now())
                .build());
        dispute.setStatus(DisputeStatus.RESOLVED);
        dispute = mongoTemplate.save(dispute);

        // Execute financial settlements
        String currency = booking.getPricingSnapshot().getCurrency();
        if (req.getCustomerRefundAmount() > 0) {
            Refund refund = mongoTemplate.save(Refund.builder()
                    .bookingId(booking.getId())
                    .disputeId(dispute.getId())
                    .customerId(booking.getCustomerId())
                    .amount(req.getCustomerRefundAmount())
                    .currency(currency)
                    .reason("DISPUTE_SPLIT_REFUND")
                    .initiatedByRole(adminPrincipal.getRoles().iterator().next().name())
                    .initiatedByUserId(adminPrincipal.getUserId())
                    .status("PROCESSED")
                    .processedAt(Instant.now())
                    .build());

            escrowLedgerService.recordEntry(
                    booking.getId(), null, refund.getId(), null, dispute.getId(),
                    "ADMIN_SPLIT_ADJUSTMENT", "PLATFORM_ESCROW_HOLD", "CUSTOMER_WALLET_OR_CARD",
                    req.getCustomerRefundAmount(), currency, adminPrincipal.getUserId());
        }

        if (req.getProviderPayoutAmount() > 0) {
            Payout payout = mongoTemplate.save(Payout.builder()
                    .providerUserId(booking.getProviderUserId())
                    .bookingIds(List.of(booking.getId()))
                    .payoutType("DISPUTE_SPLIT_PAYOUT")
                    .currency(currency)
                    .grossAmount(req.getProviderPayoutAmount() + req.getPlatformFeeRetainedAmount())
                    .platformCommission(req.getPlatformFeeRetainedAmount())
                    .netPayoutAmount(req.getProviderPayoutAmount())
                    .status("QUEUED")
                    .build());

            escrowLedgerService.recordEntry(
                    booking.getId(), null, null, payout.getId(), dispute.getId(),
                    "ADMIN_SPLIT_ADJUSTMENT", "PLATFORM_ESCROW_HOLD", "PROVIDER_PAYABLE_WALLET",
                    req.getProviderPayoutAmount(), currency, adminPrincipal.getUserId());
        }

        // Update Deposit & Booking state
        Deposit deposit = mongoTemplate.findOne(new Query(Criteria.where("bookingId").is(booking.getId())), Deposit.class);
        if (deposit != null) {
            deposit.setStatus(DepositStatus.SPLIT_SETTLED);
            deposit.setResolvedByDisputeId(dispute.getId());
            deposit.setReleasedAt(Instant.now());
            mongoTemplate.save(deposit);
        }

        booking.setStatus(BookingStatus.COMPLETED);
        mongoTemplate.save(booking);
        bookingAndEscrowService.releaseCalendarBlockAndRestoreStock(booking);

        // Apply strike if issued
        if (StringUtils.hasText(req.getStrikeIssuedToUserId())) {
            User penalizedUser = mongoTemplate.findById(req.getStrikeIssuedToUserId(), User.class);
            if (penalizedUser != null) {
                penalizedUser.addStrikeAndEvaluateSuspension();
                mongoTemplate.save(penalizedUser);
            }
        }

        // Record immutable AuditLog (FR-ADM-09)
        mongoTemplate.save(AuditLog.builder()
                .actorUserId(adminPrincipal.getUserId())
                .actorRole(adminPrincipal.getRoles().iterator().next())
                .action("RESOLVE_DISPUTE_" + req.getOutcome())
                .targetCollection("disputes")
                .targetId(dispute.getId())
                .reasonJustification(req.getJustificationSummary())
                .afterSnapshot(Map.of(
                        "outcome", req.getOutcome(),
                        "customerRefundAmount", req.getCustomerRefundAmount(),
                        "providerPayoutAmount", req.getProviderPayoutAmount(),
                        "platformFeeRetainedAmount", req.getPlatformFeeRetainedAmount()
                ))
                .build());

        return dispute;
    }

    /**
     * Request additional evidence from a disputing party with a 24-hour auto-resolve deadline (FR-ADM-06).
     */
    @Transactional
    public Dispute requestAdditionalDisputeProof(
            UserPrincipal adminPrincipal, String disputeId, String targetUserId, String promptMessage) {
        Dispute dispute = mongoTemplate.findById(disputeId, Dispute.class);
        if (dispute == null) throw new ResourceNotFoundException("Dispute not found.");

        if (dispute.getEvidenceBundle() == null) {
            dispute.setEvidenceBundle(new Dispute.EvidenceBundle());
        }
        dispute.getEvidenceBundle().setAdditionalProofRequested(Dispute.AdditionalProofRequest.builder()
                .requestedFromUserId(targetUserId)
                .promptMessage(promptMessage)
                .deadlineAt(Instant.now().plus(Duration.ofHours(24)))
                .submittedUrls(new ArrayList<>())
                .build());
        dispute.setStatus(DisputeStatus.AWAITING_ADDITIONAL_PROOF_24H);
        dispute.setAssignedModeratorId(adminPrincipal.getUserId());
        dispute = mongoTemplate.save(dispute);

        notificationService.notifyUser(
                targetUserId,
                "DISPUTE_PROOF_REQUESTED",
                "Action Required Within 24h: Dispute Evidence (" + dispute.getDisputeNumber() + ")",
                promptMessage,
                "/disputes/" + dispute.getId());

        return dispute;
    }
}

