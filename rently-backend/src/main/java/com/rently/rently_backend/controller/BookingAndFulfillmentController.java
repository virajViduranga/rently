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
public class BookingAndFulfillmentController {

    private final MongoTemplate mongoTemplate;
    private final BookingAndEscrowService bookingAndEscrowService;

    // --- Quotes & Broadcasts ---
    @PostMapping("/quotes/request")
    public ResponseEntity<ApiResponse<Quote>> requestServiceQuote(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateQuoteRequestDto req) {
        Listing listing = mongoTemplate.findById(req.getListingId(), Listing.class);
        if (listing == null || listing.getPublicationStatus() != PublicationStatus.PUBLISHED) {
            throw new ResourceNotFoundException("Service listing not available.");
        }
        Quote quote = Quote.builder()
                .customerId(principal.getUserId())
                .providerUserId(listing.getProviderUserId())
                .listingId(listing.getId())
                .broadcastRequestId(req.getBroadcastRequestId())
                .scopeSummary(req.getScopeRequirements())
                .taskPhotosFromCustomer(req.getTaskPhotosFromCustomer())
                .proposedStartAt(req.getPreferredStartAt())
                .status("REQUESTED")
                .expiresAt(Instant.now().plus(Duration.ofDays(3)))
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Quote request sent.", mongoTemplate.save(quote)));
    }

    @PostMapping("/quotes/{quoteId}/respond")
    public ResponseEntity<ApiResponse<Quote>> respondToQuote(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String quoteId,
            @Valid @RequestBody RespondQuoteDto req) {
        Quote quote = mongoTemplate.findById(quoteId, Quote.class);
        if (quote == null || !quote.getProviderUserId().equals(principal.getUserId())) {
            throw new ResourceNotFoundException("Quote not found.");
        }
        quote.setScopeSummary(req.getScopeSummary());
        quote.setLineItems(req.getLineItems());
        quote.recalculateTotal();
        quote.setEstimatedDurationMinutes(req.getEstimatedDurationMinutes());
        quote.setProposedStartAt(req.getProposedStartAt());
        quote.setExpiresAt(req.getExpiresAt());
        quote.setStatus("SENT");
        return ResponseEntity.ok(ApiResponse.ok("Itemized quote sent.", mongoTemplate.save(quote)));
    }

    @PostMapping("/quotes/{quoteId}/accept")
    public ResponseEntity<ApiResponse<Quote>> acceptQuote(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String quoteId) {
        Quote quote = mongoTemplate.findById(quoteId, Quote.class);
        if (quote == null || !quote.getCustomerId().equals(principal.getUserId())) {
            throw new ResourceNotFoundException("Quote not found.");
        }
        if (quote.getExpiresAt().isBefore(Instant.now()) || !"SENT".equals(quote.getStatus())) {
            throw new BusinessRuleException("QUOTE_EXPIRED", "This quote has expired or is no longer valid.");
        }
        quote.setStatus("ACCEPTED");
        return ResponseEntity.ok(ApiResponse.ok("Quote accepted.", mongoTemplate.save(quote)));
    }

    @PostMapping("/quotes/{quoteId}/decline")
    public ResponseEntity<ApiResponse<Quote>> declineQuote(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String quoteId) {
        Quote quote = mongoTemplate.findById(quoteId, Quote.class);
        if (quote == null || !quote.getCustomerId().equals(principal.getUserId())) {
            throw new ResourceNotFoundException("Quote not found.");
        }
        quote.setStatus("DECLINED_PRICE_MISMATCH");
        return ResponseEntity.ok(ApiResponse.ok("Quote declined.", mongoTemplate.save(quote)));
    }

    @GetMapping("/quotes/me")
    public ResponseEntity<ApiResponse<List<Quote>>> getMyQuotes(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "CUSTOMER") String roleView) {
        String field = "PROVIDER".equalsIgnoreCase(roleView) ? "providerUserId" : "customerId";
        Query q = new Query(Criteria.where(field).is(principal.getUserId()))
                .with(Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(ApiResponse.ok("Quotes fetched.", mongoTemplate.find(q, Quote.class)));
    }

    @PostMapping("/broadcast-requests")
    public ResponseEntity<ApiResponse<BroadcastRequest>> createBroadcastRequest(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateBroadcastRequestDto req) {
        BroadcastRequest br = BroadcastRequest.builder()
                .customerId(principal.getUserId())
                .requestType(req.getRequestType())
                .categoryId(req.getCategoryId())
                .title(req.getTitle())
                .description(req.getDescription())
                .mediaUrls(req.getMediaUrls())
                .neededFromAt(req.getNeededFromAt())
                .neededUntilAt(req.getNeededUntilAt())
                .maxBudget(req.getMaxBudget())
                .location(new GeoJsonPoint(req.getLongitude(), req.getLatitude()))
                .radiusKm(req.getRadiusKm())
                .status("OPEN")
                .expiresAt(Instant.now().plus(Duration.ofHours(24)))
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Broadcast posted to nearby providers.", mongoTemplate.save(br)));
    }

    @GetMapping("/broadcast-requests/nearby")
    public ResponseEntity<ApiResponse<List<BroadcastRequest>>> getNearbyBroadcasts(
            @RequestParam Double lat,
            @RequestParam Double lng,
            @RequestParam(defaultValue = "15.0") Double radiusKm,
            @RequestParam(required = false) String categoryId) {
        Query q = new Query(Criteria.where("status").is("OPEN")
                .and("location").nearSphere(new Point(lng, lat)).maxDistance(radiusKm / 6378.1));
        if (StringUtils.hasText(categoryId)) q.addCriteria(Criteria.where("categoryId").is(categoryId));
        return ResponseEntity.ok(ApiResponse.ok("Nearby broadcasts fetched.", mongoTemplate.find(q, BroadcastRequest.class)));
    }

    // --- Bookings, Price Calc, Escrow & Fulfillment ---
    @PostMapping("/bookings/calculate-price")
    public ResponseEntity<ApiResponse<PriceCalculationResponse>> calculateBookingPrice(
            @Valid @RequestBody PriceCalculationRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Price calculated.", bookingAndEscrowService.calculatePriceAndAvailability(req)));
    }

    @PostMapping("/bookings")
    public ResponseEntity<ApiResponse<Booking>> createBooking(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateBookingRequest req) {
        Booking saved = bookingAndEscrowService.createBooking(principal.getUserId(), req);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Booking created.", saved));
    }

    @GetMapping("/bookings/me")
    public ResponseEntity<ApiResponse<List<Booking>>> getMyBookings(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "CUSTOMER") String roleView,
            @RequestParam(required = false) BookingStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        int safeSize = Math.min(Math.max(size, 1), 50);
        String userField = "PROVIDER".equalsIgnoreCase(roleView) ? "providerUserId" : "customerId";
        Query q = new Query(Criteria.where(userField).is(principal.getUserId()));
        if (status != null) q.addCriteria(Criteria.where("status").is(status));
        q.with(PageRequest.of(page, safeSize, Sort.by(Sort.Direction.DESC, "createdAt")));
        return ResponseEntity.ok(ApiResponse.ok("Bookings fetched.", mongoTemplate.find(q, Booking.class)));
    }

    @GetMapping("/bookings/{id}")
    public ResponseEntity<ApiResponse<BookingFullDetailResponse>> getBookingDetail(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        Booking booking = mongoTemplate.findById(id, Booking.class);
        if (booking == null) throw new ResourceNotFoundException("Booking not found.");

        boolean isParticipant = principal.getUserId().equals(booking.getCustomerId())
                || principal.getUserId().equals(booking.getProviderUserId())
                || principal.getRoles().contains(Role.SUPER_ADMIN)
                || principal.getRoles().contains(Role.TRUST_SAFETY_MODERATOR)
                || principal.getRoles().contains(Role.CUSTOMER_SUPPORT_AGENT);
        if (!isParticipant) {
            throw new BusinessRuleException("FORBIDDEN", "You do not have access to this booking.");
        }

        Deposit deposit = mongoTemplate.findOne(new Query(Criteria.where("bookingId").is(id)), Deposit.class);
        List<HandoverInspection> inspections = mongoTemplate.find(
                new Query(Criteria.where("bookingId").is(id)).with(Sort.by(Sort.Direction.ASC, "createdAt")),
                HandoverInspection.class);
        List<BookingEvent> events = mongoTemplate.find(
                new Query(Criteria.where("bookingId").is(id)).with(Sort.by(Sort.Direction.ASC, "createdAt")),
                BookingEvent.class);
        Dispute dispute = mongoTemplate.findOne(new Query(Criteria.where("bookingId").is(id)), Dispute.class);

        return ResponseEntity.ok(ApiResponse.ok("Booking detail loaded.", BookingFullDetailResponse.builder()
                .booking(booking)
                .deposit(deposit)
                .inspections(inspections)
                .timelineEvents(events)
                .activeDispute(dispute)
                .build()));
    }

    @GetMapping("/bookings/{id}/events")
    public ResponseEntity<ApiResponse<List<BookingEvent>>> getBookingTimelineEvents(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        List<BookingEvent> events = mongoTemplate.find(
                new Query(Criteria.where("bookingId").is(id)).with(Sort.by(Sort.Direction.ASC, "createdAt")),
                BookingEvent.class);
        return ResponseEntity.ok(ApiResponse.ok("Booking timeline fetched.", events));
    }

    @PostMapping("/bookings/{id}/provider-decision")
    public ResponseEntity<ApiResponse<Booking>> providerDecision(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody ProviderBookingDecisionRequest req) {
        Booking updated = bookingAndEscrowService.handleProviderDecision(principal.getUserId(), id, req);
        return ResponseEntity.ok(ApiResponse.ok("Provider decision recorded.", updated));
    }

    @PostMapping("/bookings/{id}/pay-escrow")
    public ResponseEntity<ApiResponse<Map<String, Object>>> payAndLockEscrow(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody EscrowPaymentCaptureRequest req) {
        Map<String, Object> result = bookingAndEscrowService.captureEscrowPayment(principal.getUserId(), id, req);
        return ResponseEntity.ok(ApiResponse.ok("Booking CONFIRMED & funds locked in Escrow.", result));
    }

    @PatchMapping("/bookings/{id}/ready-for-pickup")
    public ResponseEntity<ApiResponse<Booking>> markReadyForPickup(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        Booking booking = mongoTemplate.findById(id, Booking.class);
        if (booking == null || !booking.getProviderUserId().equals(principal.getUserId())) {
            throw new ResourceNotFoundException("Booking not found.");
        }
        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new BusinessRuleException("INVALID_STATE", "Booking must be CONFIRMED first.");
        }
        booking.setStatus(BookingStatus.READY_FOR_PICKUP);
        booking = mongoTemplate.save(booking);
        bookingAndEscrowService.logBookingEvent(booking.getId(), "CONFIRMED", BookingStatus.READY_FOR_PICKUP,
                principal.getUserId(), "PROVIDER", "Provider marked item/service ready");
        return ResponseEntity.ok(ApiResponse.ok("Marked READY_FOR_PICKUP.", booking));
    }

    @PostMapping("/bookings/{id}/handover/inspect-and-start")
    public ResponseEntity<ApiResponse<Booking>> verifyHandoverAndStart(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody HandoverStartRequest req) {
        Booking updated = bookingAndEscrowService.verifyHandoverAndStart(principal.getUserId(), id, req);
        return ResponseEntity.ok(ApiResponse.ok("Handover verified. Booking is now IN_PROGRESS.", updated));
    }

    @PostMapping("/bookings/{id}/handover/reject")
    public ResponseEntity<ApiResponse<Booking>> rejectItemAtHandover(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody RejectAtHandoverRequest req) {
        Booking updated = bookingAndEscrowService.rejectAtHandover(principal.getUserId(), id, req);
        return ResponseEntity.ok(ApiResponse.ok("Item rejected at handover. 100% full escrow & deposit refund processed.", updated));
    }

    @PostMapping("/bookings/{id}/report-breakdown")
    public ResponseEntity<ApiResponse<Booking>> reportBreakdown(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody ReportBreakdownRequest req) {
        Booking updated = bookingAndEscrowService.reportMidRentalBreakdown(
                principal.getUserId(), id, req.getDescription(), req.getProofMedia());
        return ResponseEntity.ok(ApiResponse.ok("Breakdown reported and rental timer paused.", updated));
    }

    @PostMapping("/bookings/{id}/extend")
    public ResponseEntity<ApiResponse<Booking>> extendOrRescheduleBooking(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody BookingChangeOrExtendRequest req) {
        Booking updated = bookingAndEscrowService.requestExtensionOrReschedule(principal.getUserId(), id, req);
        return ResponseEntity.ok(ApiResponse.ok("Booking schedule extended.", updated));
    }

    @PostMapping("/bookings/{id}/service-materials")
    public ResponseEntity<ApiResponse<Booking>> submitExtraMaterialReceipt(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody ExtraMaterialReceiptRequest req) {
        Booking booking = mongoTemplate.findById(id, Booking.class);
        if (booking == null || !booking.getProviderUserId().equals(principal.getUserId())) {
            throw new ResourceNotFoundException("Booking not found.");
        }
        if (booking.getServiceTaskScope() == null) {
            booking.setServiceTaskScope(new Booking.ServiceTaskScope());
        }
        booking.getServiceTaskScope().getExtraMaterialReceipts().add(Booking.ExtraMaterialReceipt.builder()
                .itemName(req.getItemName())
                .amount(req.getAmount())
                .receiptImageUrl(req.getReceiptImageUrl())
                .customerApproved(false)
                .build());
        return ResponseEntity.ok(ApiResponse.ok("Extra material receipt uploaded for customer approval.", mongoTemplate.save(booking)));
    }

    @PostMapping("/bookings/{id}/return-or-complete")
    public ResponseEntity<ApiResponse<Booking>> markReturnedOrServiceCompleted(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody ReturnOrCompleteRequest req) {
        Booking updated = bookingAndEscrowService.markReturnOrServiceComplete(principal.getUserId(), id, req);
        return ResponseEntity.ok(ApiResponse.ok("Marked as RETURN_PENDING. 2-hour inspection window started.", updated));
    }

    @PostMapping("/bookings/{id}/confirm-completion")
    public ResponseEntity<ApiResponse<Booking>> confirmCompletionOrClaimIssue(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody ConfirmCompletionOrClaimDamageRequest req) {
        Booking updated = bookingAndEscrowService.finalizeCompletionOrOpenDispute(
                principal.getUserId(), id, req, false);
        return ResponseEntity.ok(ApiResponse.ok("Booking completion processed.", updated));
    }

    @PostMapping("/bookings/{id}/cancel")
    public ResponseEntity<ApiResponse<Booking>> cancelBooking(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @RequestParam(defaultValue = "CUSTOMER_CHANGED_MIND") String reasonCode,
            @RequestParam(required = false) String notes) {
        Booking updated = bookingAndEscrowService.cancelBookingWithPolicy(principal.getUserId(), id, reasonCode, notes);
        return ResponseEntity.ok(ApiResponse.ok("Booking cancelled per policy.", updated));
    }

    @PostMapping("/bookings/{id}/report-no-show")
    public ResponseEntity<ApiResponse<Booking>> reportNoShow(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        Booking booking = mongoTemplate.findById(id, Booking.class);
        if (booking == null) throw new ResourceNotFoundException("Booking not found.");
        if (Instant.now().isBefore(booking.getSchedule().getRequestedStartAt().plus(Duration.ofMinutes(20)))) {
            throw new BusinessRuleException("GRACE_PERIOD_ACTIVE",
                    "Please allow the 20-minute grace period after start time before reporting a no-show.");
        }
        String reason = principal.getUserId().equals(booking.getCustomerId()) ? "PROVIDER_NO_SHOW" : "CUSTOMER_NO_SHOW";
        Booking updated = bookingAndEscrowService.cancelBookingWithPolicy(principal.getUserId(), id, reason, "Verified no-show after 20m grace period");
        return ResponseEntity.ok(ApiResponse.ok("No-show recorded and escrow settled.", updated));
    }
}
