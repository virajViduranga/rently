package com.rently.rently_backend.controller;

import com.rently.rently_backend.dto.MarketplaceDtos.*;
import com.rently.rently_backend.exception.ApiResponse;
import com.rently.rently_backend.exception.BusinessRuleException;
import com.rently.rently_backend.exception.ResourceNotFoundException;
import com.rently.rently_backend.model.*;
import com.rently.rently_backend.model.enums.*;
import com.rently.rently_backend.repository.UserRepository;
import com.rently.rently_backend.security.JwtTokenProvider;
import com.rently.rently_backend.security.UserPrincipal;
import com.rently.rently_backend.service.AuthAndAccountService;
import com.rently.rently_backend.service.BookingAndEscrowService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.geo.Point;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.geo.GeoJsonPoint;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

// ----------------------------------------------------------------------------
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class EngagementAndAdminController {

    private static final Pattern OFF_PLATFORM_LEAK_REGEX = Pattern.compile("(\\+94|0)?[7][0-9]{8}|[0-9]{10,16}");

    private final MongoTemplate mongoTemplate;
    private final BookingAndEscrowService bookingAndEscrowService;

    // --- Customer & Provider Dashboards ---
    @GetMapping("/dashboard/customer")
    public ResponseEntity<ApiResponse<CustomerDashboardResponse>> getCustomerDashboard(
            @AuthenticationPrincipal UserPrincipal principal) {
        String uid = principal.getUserId();
        List<Booking> upcoming = mongoTemplate.find(
                new Query(Criteria.where("customerId").is(uid)
                        .and("status").in(List.of(BookingStatus.PENDING, BookingStatus.AWAITING_PAYMENT, BookingStatus.CONFIRMED, BookingStatus.READY_FOR_PICKUP))),
                Booking.class);
        List<Booking> active = mongoTemplate.find(
                new Query(Criteria.where("customerId").is(uid)
                        .and("status").in(List.of(BookingStatus.IN_PROGRESS, BookingStatus.RETURN_PENDING, BookingStatus.OVERDUE))),
                Booking.class);
        List<Quote> quotes = mongoTemplate.find(
                new Query(Criteria.where("customerId").is(uid).and("status").is("SENT")), Quote.class);
        List<Favorite> favs = mongoTemplate.find(
                new Query(Criteria.where("userId").is(uid)), Favorite.class);
        long unread = mongoTemplate.count(
                new Query(Criteria.where("userId").is(uid).and("isRead").is(false)), Notification.class);
        List<SupportTicket> tickets = mongoTemplate.find(
                new Query(Criteria.where("requesterUserId").is(uid).and("status").ne("CLOSED")), SupportTicket.class);

        List<String> actions = new ArrayList<>();
        upcoming.stream().filter(b -> b.getStatus() == BookingStatus.AWAITING_PAYMENT)
                .forEach(b -> actions.add("Complete escrow payment for booking " + b.getBookingNumber()));
        active.stream().filter(b -> b.getStatus() == BookingStatus.RETURN_PENDING)
                .forEach(b -> actions.add("Return inspection in progress for " + b.getBookingNumber()));

        return ResponseEntity.ok(ApiResponse.ok("Customer dashboard loaded.", CustomerDashboardResponse.builder()
                .upcomingBookings(upcoming)
                .activeBookings(active)
                .actionItems(actions)
                .pendingQuotes(quotes)
                .savedFavorites(favs)
                .unreadNotificationsCount(unread)
                .openSupportTickets(tickets)
                .build()));
    }

    @GetMapping("/dashboard/provider")
    public ResponseEntity<ApiResponse<ProviderDashboardResponse>> getProviderDashboard(
            @AuthenticationPrincipal UserPrincipal principal) {
        String uid = principal.getUserId();
        List<Booking> pending = mongoTemplate.find(
                new Query(Criteria.where("providerUserId").is(uid).and("status").is(BookingStatus.PENDING)), Booking.class);
        List<Booking> upcoming = mongoTemplate.find(
                new Query(Criteria.where("providerUserId").is(uid).and("status").in(List.of(BookingStatus.CONFIRMED, BookingStatus.READY_FOR_PICKUP))), Booking.class);
        List<Booking> active = mongoTemplate.find(
                new Query(Criteria.where("providerUserId").is(uid).and("status").in(List.of(BookingStatus.IN_PROGRESS, BookingStatus.RETURN_PENDING))), Booking.class);

        double escrowBalance = active.stream()
                .mapToDouble(b -> b.getPricingSnapshot().getNetProviderPayoutEstimate()).sum();

        List<Listing> allListings = mongoTemplate.find(new Query(Criteria.where("providerUserId").is(uid)), Listing.class);
        Map<String, Long> counts = allListings.stream()
                .collect(Collectors.groupingBy(l -> l.getPublicationStatus().name(), Collectors.counting()));

        return ResponseEntity.ok(ApiResponse.ok("Provider overview loaded.", ProviderDashboardResponse.builder()
                .pendingApprovalRequests(pending)
                .upcomingFulfillments(upcoming)
                .activeRentalsAndServices(active)
                .listingCountsByStatus(counts)
                .pendingEscrowBalance(escrowBalance)
                .build()));
    }

    // --- Reviews ---
    @PostMapping("/reviews")
    public ResponseEntity<ApiResponse<Review>> submitReview(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateReviewRequest req) {
        Booking booking = mongoTemplate.findById(req.getBookingId(), Booking.class);
        if (booking == null || booking.getStatus() != BookingStatus.COMPLETED) {
            throw new BusinessRuleException("REVIEW_NOT_ELIGIBLE", "Reviews can only be submitted for COMPLETED bookings.");
        }
        boolean isCustomer = principal.getUserId().equals(booking.getCustomerId());
        boolean isProvider = principal.getUserId().equals(booking.getProviderUserId());
        if (!isCustomer && !isProvider) {
            throw new BusinessRuleException("FORBIDDEN", "Only participants of this booking can leave a review.");
        }

        String direction = isCustomer ? "CUSTOMER_TO_PROVIDER" : "PROVIDER_TO_CUSTOMER";
        Review review = Review.builder()
                .bookingId(booking.getId())
                .listingId(booking.getListingId())
                .reviewerId(principal.getUserId())
                .revieweeId(isCustomer ? booking.getProviderUserId() : booking.getCustomerId())
                .reviewDirection(direction)
                .rating(req.getRating())
                .subRatings(req.getSubRatings())
                .comment(req.getComment())
                .photoUrls(req.getPhotoUrls())
                .isBlindRevealed(true)
                .revealAfterAt(Instant.now())
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Review submitted.", mongoTemplate.save(review)));
    }

    @PostMapping("/reviews/{reviewId}/reply")
    public ResponseEntity<ApiResponse<Review>> replyToReview(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String reviewId,
            @Valid @RequestBody ReplyToReviewRequest req) {
        Review review = mongoTemplate.findById(reviewId, Review.class);
        if (review == null || !review.getRevieweeId().equals(principal.getUserId())) {
            throw new ResourceNotFoundException("Review not found.");
        }
        review.setProviderReply(new Review.ProviderReply(req.getReplyText(), Instant.now()));
        return ResponseEntity.ok(ApiResponse.ok("Reply posted.", mongoTemplate.save(review)));
    }

    @GetMapping("/listings/{listingId}/reviews")
    public ResponseEntity<ApiResponse<List<Review>>> getListingReviews(
            @PathVariable String listingId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        int safeSize = Math.min(Math.max(size, 1), 50);
        Query q = new Query(Criteria.where("listingId").is(listingId)
                .and("isBlindRevealed").is(true)
                .and("moderationStatus").is("VISIBLE"))
                .with(PageRequest.of(page, safeSize, Sort.by(Sort.Direction.DESC, "createdAt")));
        return ResponseEntity.ok(ApiResponse.ok("Reviews fetched.", mongoTemplate.find(q, Review.class)));
    }

    // --- Messaging & Conversations (/messages) ---
    @GetMapping("/conversations")
    public ResponseEntity<ApiResponse<List<Conversation>>> getMyConversations(
            @AuthenticationPrincipal UserPrincipal principal) {
        Query q = new Query(Criteria.where("participants.userId").is(principal.getUserId()))
                .with(Sort.by(Sort.Direction.DESC, "lastMessageAt"));
        return ResponseEntity.ok(ApiResponse.ok("Conversations fetched.", mongoTemplate.find(q, Conversation.class)));
    }

    @PostMapping("/conversations")
    public ResponseEntity<ApiResponse<Conversation>> startOrGetConversation(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody StartConversationRequest req) {
        Conversation conv = Conversation.builder()
                .listingId(req.getListingId())
                .bookingId(req.getBookingId())
                .participants(List.of(
                        new Conversation.Participant(principal.getUserId(), "CUSTOMER", Instant.now()),
                        new Conversation.Participant(req.getRecipientUserId(), "PROVIDER", null)
                ))
                .lastMessagePreview(req.getInitialMessage())
                .lastMessageAt(Instant.now())
                .status("ACTIVE")
                .build();
        conv = mongoTemplate.save(conv);

        boolean leak = OFF_PLATFORM_LEAK_REGEX.matcher(req.getInitialMessage()).find();
        mongoTemplate.save(Message.builder()
                .conversationId(conv.getId())
                .senderId(principal.getUserId())
                .messageType("TEXT")
                .text(req.getInitialMessage())
                .flaggedForOffPlatformLeak(leak)
                .build());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Conversation started.", conv));
    }

    @GetMapping("/conversations/{id}/messages")
    public ResponseEntity<ApiResponse<List<Message>>> getConversationMessages(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        int safeSize = Math.min(Math.max(size, 1), 50);
        Query q = new Query(Criteria.where("conversationId").is(id))
                .with(PageRequest.of(page, safeSize, Sort.by(Sort.Direction.ASC, "createdAt")));
        return ResponseEntity.ok(ApiResponse.ok("Messages fetched.", mongoTemplate.find(q, Message.class)));
    }

    @PostMapping("/conversations/{id}/messages")
    public ResponseEntity<ApiResponse<Message>> sendMessage(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody SendMessageRequest req) {
        Conversation conv = mongoTemplate.findById(id, Conversation.class);
        if (conv == null) throw new ResourceNotFoundException("Conversation not found.");

        boolean leak = OFF_PLATFORM_LEAK_REGEX.matcher(req.getText()).find();
        if (leak) conv.setHasOffPlatformWarningTriggered(true);
        conv.setLastMessagePreview(req.getText().length() > 80 ? req.getText().substring(0, 80) + "..." : req.getText());
        conv.setLastMessageAt(Instant.now());
        mongoTemplate.save(conv);

        Message msg = Message.builder()
                .conversationId(id)
                .senderId(principal.getUserId())
                .messageType("TEXT")
                .text(req.getText())
                .attachments(req.getAttachments())
                .structuredPayload(req.getStructuredPayload())
                .flaggedForOffPlatformLeak(leak)
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Message sent.", mongoTemplate.save(msg)));
    }

    // --- Favorites (/favorites) ---
    @GetMapping("/favorites")
    public ResponseEntity<ApiResponse<List<Favorite>>> getMyFavorites(
            @AuthenticationPrincipal UserPrincipal principal) {
        Query q = new Query(Criteria.where("userId").is(principal.getUserId()))
                .with(Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(ApiResponse.ok("Favorites fetched.", mongoTemplate.find(q, Favorite.class)));
    }

    @PostMapping("/favorites/{listingId}")
    public ResponseEntity<ApiResponse<Favorite>> addFavorite(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String listingId) {
        Query q = new Query(Criteria.where("userId").is(principal.getUserId()).and("listingId").is(listingId));
        Favorite existing = mongoTemplate.findOne(q, Favorite.class);
        if (existing != null) return ResponseEntity.ok(ApiResponse.ok("Already in favorites.", existing));

        Favorite fav = Favorite.builder().userId(principal.getUserId()).listingId(listingId).build();
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Added to favorites.", mongoTemplate.save(fav)));
    }

    @DeleteMapping("/favorites/{listingId}")
    public ResponseEntity<ApiResponse<String>> removeFavorite(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String listingId) {
        Query q = new Query(Criteria.where("userId").is(principal.getUserId()).and("listingId").is(listingId));
        mongoTemplate.remove(q, Favorite.class);
        return ResponseEntity.ok(ApiResponse.ok("Removed from favorites.", listingId));
    }

    // --- Notifications ---
    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<List<Notification>>> getMyNotifications(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        int safeSize = Math.min(Math.max(size, 1), 50);
        Query q = new Query(Criteria.where("userId").is(principal.getUserId()))
                .with(PageRequest.of(page, safeSize, Sort.by(Sort.Direction.DESC, "createdAt")));
        return ResponseEntity.ok(ApiResponse.ok("Notifications fetched.", mongoTemplate.find(q, Notification.class)));
    }

    @PatchMapping("/notifications/{id}/read")
    public ResponseEntity<ApiResponse<String>> markNotificationRead(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        Notification n = mongoTemplate.findById(id, Notification.class);
        if (n != null && principal.getUserId().equals(n.getUserId())) {
            n.setIsRead(true);
            n.setReadAt(Instant.now());
            mongoTemplate.save(n);
        }
        return ResponseEntity.ok(ApiResponse.ok("Marked as read.", id));
    }

    @PatchMapping("/notifications/read-all")
    public ResponseEntity<ApiResponse<String>> markAllNotificationsRead(
            @AuthenticationPrincipal UserPrincipal principal) {
        Query q = new Query(Criteria.where("userId").is(principal.getUserId()).and("isRead").is(false));
        List<Notification> unread = mongoTemplate.find(q, Notification.class);
        Instant now = Instant.now();
        unread.forEach(n -> {
            n.setIsRead(true);
            n.setReadAt(now);
            mongoTemplate.save(n);
        });
        return ResponseEntity.ok(ApiResponse.ok("All notifications marked as read.", null));
    }

    // --- Reports, Support Tickets & User Dispute Evidence ---
    @PostMapping("/reports")
    public ResponseEntity<ApiResponse<Report>> createReport(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateReportRequest req) {
        Report report = Report.builder()
                .reporterUserId(principal.getUserId())
                .targetType(req.getTargetType())
                .targetId(req.getTargetId())
                .reasonCategory(req.getReasonCategory())
                .description(req.getDescription())
                .evidenceUrls(req.getEvidenceUrls())
                .riskPriority("PROHIBITED_OR_DANGEROUS_ITEM".equals(req.getReasonCategory()) ? "CRITICAL" : "MEDIUM")
                .status("OPEN")
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Report submitted to Trust & Safety.", mongoTemplate.save(report)));
    }

    @PostMapping("/support-tickets")
    public ResponseEntity<ApiResponse<SupportTicket>> createSupportTicket(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateSupportTicketRequest req) {
        SupportTicket ticket = SupportTicket.builder()
                .ticketNumber("TKT-" + Instant.now().toEpochMilli())
                .requesterUserId(principal.getUserId())
                .bookingId(req.getBookingId())
                .category(req.getCategory())
                .priority(req.getPriority())
                .subject(req.getSubject())
                .description(req.getDescription())
                .liveSosGps(req.getSosLatitude() != null && req.getSosLongitude() != null
                        ? new GeoJsonPoint(req.getSosLongitude(), req.getSosLatitude()) : null)
                .status("OPEN")
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Support ticket created.", mongoTemplate.save(ticket)));
    }

    @GetMapping("/support-tickets/me")
    public ResponseEntity<ApiResponse<List<SupportTicket>>> getMySupportTickets(
            @AuthenticationPrincipal UserPrincipal principal) {
        Query q = new Query(Criteria.where("requesterUserId").is(principal.getUserId()))
                .with(Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(ApiResponse.ok("Support tickets fetched.", mongoTemplate.find(q, SupportTicket.class)));
    }

    @GetMapping("/disputes/{id}")
    public ResponseEntity<ApiResponse<Dispute>> getDisputeForParticipant(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        Dispute d = mongoTemplate.findById(id, Dispute.class);
        if (d == null) throw new ResourceNotFoundException("Dispute not found.");
        return ResponseEntity.ok(ApiResponse.ok("Dispute fetched.", d));
    }

    @PostMapping("/disputes/{id}/evidence")
    public ResponseEntity<ApiResponse<Dispute>> uploadDisputeCounterEvidence(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody UploadDisputeEvidenceRequest req) {
        Dispute d = mongoTemplate.findById(id, Dispute.class);
        if (d == null) throw new ResourceNotFoundException("Dispute not found.");
        if (d.getEvidenceBundle() == null) d.setEvidenceBundle(new Dispute.EvidenceBundle());
        if (d.getEvidenceBundle().getAdditionalProofRequested() != null) {
            d.getEvidenceBundle().getAdditionalProofRequested().setSubmittedUrls(req.getEvidenceUrls());
        } else {
            d.getEvidenceBundle().setRepairQuoteOrReceiptUrls(req.getEvidenceUrls());
        }
        d.setStatus(DisputeStatus.UNDER_MODERATOR_REVIEW);
        return ResponseEntity.ok(ApiResponse.ok("Evidence uploaded for moderator review.", mongoTemplate.save(d)));
    }

    // ========================================================================
    // ADMIN, MODERATION, FINANCE & SUPER ADMIN CONSOLE ENDPOINTS (/admin/**)
    // ========================================================================
    @GetMapping("/admin/dashboard")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>> getAdminDashboard() {
        long totalUsers = mongoTemplate.count(new Query(), User.class);
        long pendingKyc = mongoTemplate.count(new Query(Criteria.where("status").is(VerificationStatus.PENDING)), VerificationRecord.class);
        long pendingMod = mongoTemplate.count(new Query(Criteria.where("publicationStatus").is(PublicationStatus.PENDING_MODERATION)), Listing.class);
        long openReports = mongoTemplate.count(new Query(Criteria.where("status").is("OPEN")), Report.class);
        long openDisputes = mongoTemplate.count(new Query(Criteria.where("status").ne(DisputeStatus.RESOLVED)), Dispute.class);
        List<Booking> stuck = mongoTemplate.find(new Query(Criteria.where("status").is(BookingStatus.OVERDUE)).limit(20), Booking.class);

        return ResponseEntity.ok(ApiResponse.ok("Admin dashboard loaded.", AdminDashboardResponse.builder()
                .totalUsers(totalUsers)
                .pendingProviderKycCount(pendingKyc)
                .pendingModerationListingsCount(pendingMod)
                .openReportsCount(openReports)
                .openDisputesCount(openDisputes)
                .stuckOrOverdueBookingsAlert(stuck)
                .build()));
    }

    @GetMapping("/admin/disputes")
    public ResponseEntity<ApiResponse<List<Dispute>>> getAdminDisputesQueue(
            @RequestParam(required = false) DisputeStatus status) {
        Query q = new Query();
        if (status != null) q.addCriteria(Criteria.where("status").is(status));
        q.with(Sort.by(Sort.Direction.ASC, "createdAt"));
        return ResponseEntity.ok(ApiResponse.ok("Disputes queue loaded.", mongoTemplate.find(q, Dispute.class)));
    }

    @GetMapping("/admin/disputes/{disputeId}")
    public ResponseEntity<ApiResponse<AdminDisputeInspectResponse>> inspectDisputeSideBySide(
            @PathVariable String disputeId) {
        Dispute dispute = mongoTemplate.findById(disputeId, Dispute.class);
        if (dispute == null) throw new ResourceNotFoundException("Dispute not found.");
        Booking booking = mongoTemplate.findById(dispute.getBookingId(), Booking.class);
        Deposit deposit = mongoTemplate.findOne(new Query(Criteria.where("bookingId").is(dispute.getBookingId())), Deposit.class);

        HandoverInspection pre = mongoTemplate.findOne(
                new Query(Criteria.where("bookingId").is(dispute.getBookingId())
                        .and("stage").in(InspectionStage.PRE_HANDOVER_ITEM_CHECK, InspectionStage.SERVICE_BEFORE_WORK)),
                HandoverInspection.class);
        HandoverInspection post = mongoTemplate.findOne(
                new Query(Criteria.where("bookingId").is(dispute.getBookingId())
                        .and("stage").in(InspectionStage.POST_RETURN_ITEM_CHECK, InspectionStage.SERVICE_AFTER_WORK)),
                HandoverInspection.class);

        Conversation conv = mongoTemplate.findOne(new Query(Criteria.where("bookingId").is(dispute.getBookingId())), Conversation.class);
        List<Message> chat = conv == null ? List.of() : mongoTemplate.find(
                new Query(Criteria.where("conversationId").is(conv.getId())).with(Sort.by(Sort.Direction.ASC, "createdAt")),
                Message.class);

        return ResponseEntity.ok(ApiResponse.ok("Side-by-side dispute evidence loaded.", AdminDisputeInspectResponse.builder()
                .dispute(dispute)
                .booking(booking)
                .deposit(deposit)
                .preHandoverInspection(pre)
                .postReturnInspection(post)
                .chatTranscript(chat)
                .build()));
    }

    @PostMapping("/admin/disputes/{disputeId}/request-proof")
    @PreAuthorize("hasAnyRole('TRUST_SAFETY_MODERATOR', 'FINANCE_ESCROW_OFFICER', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Dispute>> requestDisputeProof24h(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String disputeId,
            @Valid @RequestBody RequestAdditionalProofDto req) {
        Dispute dispute = mongoTemplate.findById(disputeId, Dispute.class);
        if (dispute == null) throw new ResourceNotFoundException("Dispute not found.");
        if (dispute.getEvidenceBundle() == null) dispute.setEvidenceBundle(new Dispute.EvidenceBundle());
        dispute.getEvidenceBundle().setAdditionalProofRequested(Dispute.AdditionalProofRequest.builder()
                .requestedFromUserId(req.getTargetUserId())
                .promptMessage(req.getPromptMessage())
                .deadlineAt(Instant.now().plus(Duration.ofHours(24)))
                .submittedUrls(new ArrayList<>())
                .build());
        dispute.setStatus(DisputeStatus.AWAITING_ADDITIONAL_PROOF_24H);
        dispute.setAssignedModeratorId(principal.getUserId());
        return ResponseEntity.ok(ApiResponse.ok("24-hour proof request sent.", mongoTemplate.save(dispute)));
    }

    @PostMapping("/admin/disputes/{disputeId}/resolve")
    @PreAuthorize("hasAnyRole('TRUST_SAFETY_MODERATOR', 'FINANCE_ESCROW_OFFICER', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Dispute>> resolveDispute(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String disputeId,
            @Valid @RequestBody ResolveDisputeRequest req) {
        Dispute dispute = mongoTemplate.findById(disputeId, Dispute.class);
        if (dispute == null) throw new ResourceNotFoundException("Dispute not found.");

        dispute.setResolution(Dispute.DisputeResolution.builder()
                .outcome(req.getOutcome())
                .customerRefundAmount(req.getCustomerRefundAmount())
                .providerPayoutAmount(req.getProviderPayoutAmount())
                .platformFeeRetainedAmount(req.getPlatformFeeRetainedAmount())
                .strikeIssuedToUserId(req.getStrikeIssuedToUserId())
                .resolvedByAdminId(principal.getUserId())
                .justificationSummary(req.getJustificationSummary())
                .resolvedAt(Instant.now())
                .build());
        dispute.setStatus(DisputeStatus.RESOLVED);
        mongoTemplate.save(dispute);

        logAdminAction(principal, "RESOLVE_DISPUTE_" + req.getOutcome(), "disputes", dispute.getId(),
                req.getJustificationSummary(), Map.of(
                        "customerRefund", req.getCustomerRefundAmount(),
                        "providerPayout", req.getProviderPayoutAmount(),
                        "platformFee", req.getPlatformFeeRetainedAmount()));

        return ResponseEntity.ok(ApiResponse.ok("Dispute resolved and audit log recorded.", dispute));
    }

    @GetMapping("/admin/moderation/kyc")
    public ResponseEntity<ApiResponse<List<VerificationRecord>>> getKycModerationQueue() {
        Query q = new Query(Criteria.where("status").is(VerificationStatus.PENDING))
                .with(Sort.by(Sort.Direction.ASC, "createdAt"));
        return ResponseEntity.ok(ApiResponse.ok("KYC queue loaded.", mongoTemplate.find(q, VerificationRecord.class)));
    }

    @PatchMapping("/admin/moderation/kyc/{recordId}")
    public ResponseEntity<ApiResponse<VerificationRecord>> reviewKycRecord(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String recordId,
            @Valid @RequestBody AdminKycReviewRequest req) {
        VerificationRecord rec = mongoTemplate.findById(recordId, VerificationRecord.class);
        if (rec == null) throw new ResourceNotFoundException("Verification record not found.");

        rec.setReviewedByAdminId(principal.getUserId());
        rec.setReviewedAt(Instant.now());
        if ("APPROVE".equalsIgnoreCase(req.getDecision())) {
            rec.setStatus(VerificationStatus.APPROVED);
            User u = mongoTemplate.findById(rec.getUserId(), User.class);
            if (u != null) {
                u.setProviderStatus("ACTIVE");
                u.getTrustProfile().setIdentityVerified(true);
                u.getTrustProfile().setKycTier(KycTier.TIER_2_NIC_SELFIE);
                mongoTemplate.save(u);
            }
        } else {
            rec.setStatus("REJECT_FINAL".equalsIgnoreCase(req.getDecision())
                    ? VerificationStatus.REJECTED_FINAL : VerificationStatus.REJECTED_RETRYABLE);
            rec.setFailedFields(req.getFailedFields() != null ? req.getFailedFields() : new ArrayList<>());
        }
        mongoTemplate.save(rec);
        logAdminAction(principal, "REVIEW_KYC_" + req.getDecision(), "verification_records", rec.getId(), "KYC review", null);
        return ResponseEntity.ok(ApiResponse.ok("KYC review saved.", rec));
    }

    @GetMapping("/admin/moderation/listings")
    public ResponseEntity<ApiResponse<List<Listing>>> getFlaggedListingsQueue() {
        Query q = new Query(Criteria.where("publicationStatus").is(PublicationStatus.PENDING_MODERATION))
                .with(Sort.by(Sort.Direction.ASC, "createdAt"));
        return ResponseEntity.ok(ApiResponse.ok("Moderation listings loaded.", mongoTemplate.find(q, Listing.class)));
    }

    @PatchMapping("/admin/moderation/listings/{id}")
    public ResponseEntity<ApiResponse<Listing>> moderateListing(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody AdminListingModerationRequest req) {
        Listing listing = mongoTemplate.findById(id, Listing.class);
        if (listing == null) throw new ResourceNotFoundException("Listing not found.");

        PublicationStatus target = switch (req.getAction().toUpperCase()) {
            case "APPROVE" -> PublicationStatus.PUBLISHED;
            case "PAUSE" -> PublicationStatus.PAUSED_BY_PROVIDER;
            default -> PublicationStatus.HIDDEN_BY_MODERATOR;
        };
        listing.setPublicationStatus(target);
        listing.getModerationMeta().setReviewedByModeratorId(principal.getUserId());
        listing.getModerationMeta().setRejectionReason(req.getReason());
        mongoTemplate.save(listing);

        logAdminAction(principal, "MODERATE_LISTING_" + req.getAction(), "listings", listing.getId(), req.getReason(), null);
        return ResponseEntity.ok(ApiResponse.ok("Listing moderation applied.", listing));
    }

    @GetMapping("/admin/moderation/reports")
    public ResponseEntity<ApiResponse<List<Report>>> getReportsQueue() {
        Query q = new Query(Criteria.where("status").in("OPEN", "IN_REVIEW"))
                .with(Sort.by(Sort.Direction.DESC, "riskPriority"));
        return ResponseEntity.ok(ApiResponse.ok("Abuse reports loaded.", mongoTemplate.find(q, Report.class)));
    }

    @PatchMapping("/admin/moderation/reports/{id}")
    public ResponseEntity<ApiResponse<Report>> resolveReport(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @RequestParam String status,
            @RequestParam String notes) {
        Report r = mongoTemplate.findById(id, Report.class);
        if (r == null) throw new ResourceNotFoundException("Report not found.");
        r.setStatus(status);
        r.setResolutionNotes(notes);
        r.setAssignedModeratorId(principal.getUserId());
        r.setResolvedAt(Instant.now());
        mongoTemplate.save(r);
        logAdminAction(principal, "RESOLVE_REPORT", "reports", r.getId(), notes, null);
        return ResponseEntity.ok(ApiResponse.ok("Report updated.", r));
    }

    @GetMapping("/admin/users")
    public ResponseEntity<ApiResponse<List<User>>> searchUsersForAdmin(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        int safeSize = Math.min(Math.max(size, 1), 50);
        Query q = new Query();
        if (StringUtils.hasText(query)) {
            q.addCriteria(new Criteria().orOperator(
                    Criteria.where("email").regex(query, "i"),
                    Criteria.where("profile.displayName").regex(query, "i")
            ));
        }
        q.with(PageRequest.of(page, safeSize, Sort.by(Sort.Direction.DESC, "createdAt")));
        List<User> users = mongoTemplate.find(q, User.class);
        users.forEach(u -> u.setPasswordHash(null));
        return ResponseEntity.ok(ApiResponse.ok("Users fetched.", users));
    }

    @PatchMapping("/admin/users/{id}/status")
    public ResponseEntity<ApiResponse<User>> updateUserAndProviderStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody AdminUpdateUserStatusRequest req) {
        User u = mongoTemplate.findById(id, User.class);
        if (u == null) throw new ResourceNotFoundException("User not found.");
        u.setStatus(req.getUserStatus());
        u.setProviderStatus(req.getProviderStatus());
        mongoTemplate.save(u);
        u.setPasswordHash(null);

        logAdminAction(principal, "UPDATE_USER_STATUS", "users", u.getId(), req.getReason(),
                Map.of("userStatus", req.getUserStatus().name(), "providerStatus", req.getProviderStatus()));
        return ResponseEntity.ok(ApiResponse.ok("User status updated.", u));
    }

    @PostMapping("/admin/bookings/{id}/reassign")
    public ResponseEntity<ApiResponse<Booking>> emergencyReassignBooking(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody AdminReassignBookingRequest req) {
        Booking b = mongoTemplate.findById(id, Booking.class);
        if (b == null) throw new ResourceNotFoundException("Booking not found.");
        b.setProviderUserId(req.getNewProviderUserId());
        b.setListingId(req.getNewListingId());
        mongoTemplate.save(b);

        bookingAndEscrowService.logBookingEvent(b.getId(), b.getStatus().name(), b.getStatus(),
                principal.getUserId(), "SUPPORT_AGENT", "Emergency provider reassignment: " + req.getReason());
        logAdminAction(principal, "REASSIGN_BOOKING", "bookings", b.getId(), req.getReason(), null);
        return ResponseEntity.ok(ApiResponse.ok("Booking reassigned to backup provider.", b));
    }

    @PostMapping("/admin/super/categories")
    public ResponseEntity<ApiResponse<Category>> createCategory(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody Category category) {
        category.setCreatedAt(Instant.now());
        category.setUpdatedAt(Instant.now());
        Category saved = mongoTemplate.save(category);
        logAdminAction(principal, "CREATE_CATEGORY", "categories", saved.getId(), "Created category " + saved.getName(), null);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Category created.", saved));
    }

    @PutMapping("/admin/super/categories/{id}")
    public ResponseEntity<ApiResponse<Category>> updateCategory(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @RequestBody Category categoryReq) {
        categoryReq.setId(id);
        categoryReq.setUpdatedAt(Instant.now());
        Category saved = mongoTemplate.save(categoryReq);
        logAdminAction(principal, "UPDATE_CATEGORY", "categories", saved.getId(), "Updated category " + saved.getName(), null);
        return ResponseEntity.ok(ApiResponse.ok("Category updated.", saved));
    }

    @GetMapping("/admin/super/audit-logs")
    public ResponseEntity<ApiResponse<List<AuditLog>>> getAuditLogs(
            @RequestParam(required = false) String targetCollection,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        int safeSize = Math.min(Math.max(size, 1), 50);
        Query q = new Query();
        if (StringUtils.hasText(targetCollection)) {
            q.addCriteria(Criteria.where("targetCollection").is(targetCollection));
        }
        q.with(PageRequest.of(page, safeSize, Sort.by(Sort.Direction.DESC, "createdAt")));
        return ResponseEntity.ok(ApiResponse.ok("Audit logs fetched.", mongoTemplate.find(q, AuditLog.class)));
    }

    private void logAdminAction(UserPrincipal principal, String action, String collection, String targetId, String reason, Map<String, Object> after) {
        mongoTemplate.save(AuditLog.builder()
                .actorUserId(principal.getUserId())
                .actorRole(principal.getRoles().iterator().next())
                .action(action)
                .targetCollection(collection)
                .targetId(targetId)
                .reasonJustification(reason)
                .afterSnapshot(after)
                .build());
    }
}
