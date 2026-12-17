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
public class ListingAndDiscoveryController {

    private final MongoTemplate mongoTemplate;

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<Category>>> getActiveCategories(
            @RequestParam(required = false) String categoryType) {
        Query q = new Query(Criteria.where("isActive").is(true));
        if (StringUtils.hasText(categoryType)) {
            q.addCriteria(Criteria.where("categoryType").in(categoryType.toUpperCase(), "BOTH"));
        }
        return ResponseEntity.ok(ApiResponse.ok("Categories fetched.", mongoTemplate.find(q, Category.class)));
    }

    @GetMapping("/categories/{slug}")
    public ResponseEntity<ApiResponse<Category>> getCategoryBySlug(@PathVariable String slug) {
        Category cat = mongoTemplate.findOne(new Query(Criteria.where("slug").is(slug).and("isActive").is(true)), Category.class);
        if (cat == null) throw new ResourceNotFoundException("Category not found.");
        return ResponseEntity.ok(ApiResponse.ok("Category fetched.", cat));
    }

    @PostMapping("/provider/listings")
    public ResponseEntity<ApiResponse<Listing>> createListing(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpsertListingRequest req) {
        Listing saved = saveOrUpdateListingInternal(principal.getUserId(), null, req);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Listing created.", saved));
    }

    @PutMapping("/provider/listings/{id}")
    public ResponseEntity<ApiResponse<Listing>> updateListing(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody UpsertListingRequest req) {
        Listing updated = saveOrUpdateListingInternal(principal.getUserId(), id, req);
        return ResponseEntity.ok(ApiResponse.ok("Listing updated (existing booking snapshots remain untouched).", updated));
    }

    @GetMapping("/provider/listings")
    public ResponseEntity<ApiResponse<List<Listing>>> getMyProviderListings(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) PublicationStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        int safeSize = Math.min(Math.max(size, 1), 50);
        Query q = new Query(Criteria.where("providerUserId").is(principal.getUserId()));
        if (status != null) q.addCriteria(Criteria.where("publicationStatus").is(status));
        q.with(PageRequest.of(page, safeSize, Sort.by(Sort.Direction.DESC, "createdAt")));
        return ResponseEntity.ok(ApiResponse.ok("Provider listings fetched.", mongoTemplate.find(q, Listing.class)));
    }

    @GetMapping("/provider/listings/{id}/preview")
    public ResponseEntity<ApiResponse<Listing>> previewOwnListing(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        Listing listing = mongoTemplate.findById(id, Listing.class);
        if (listing == null || !listing.getProviderUserId().equals(principal.getUserId())) {
            throw new ResourceNotFoundException("Listing not found.");
        }
        return ResponseEntity.ok(ApiResponse.ok("Listing preview.", listing));
    }

    @PatchMapping("/provider/listings/{id}/publish")
    public ResponseEntity<ApiResponse<Listing>> publishListing(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        Listing listing = mongoTemplate.findById(id, Listing.class);
        if (listing == null || !listing.getProviderUserId().equals(principal.getUserId())) {
            throw new ResourceNotFoundException("Listing not found.");
        }
        listing.validatePolymorphicIntegrity();
        boolean highDepositRisk = listing.getPricing().getSecurityDepositAmount() != null
                && listing.getPricing().getSecurityDepositAmount() > 100000;
        listing.setPublicationStatus(highDepositRisk
                ? PublicationStatus.PENDING_MODERATION : PublicationStatus.PUBLISHED);
        mongoTemplate.save(listing);
        return ResponseEntity.ok(ApiResponse.ok("Listing status updated to " + listing.getPublicationStatus(), listing));
    }

    @DeleteMapping("/provider/listings/{id}")
    public ResponseEntity<ApiResponse<Listing>> deleteOrPauseListing(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id) {
        Listing listing = mongoTemplate.findById(id, Listing.class);
        if (listing == null || !listing.getProviderUserId().equals(principal.getUserId())) {
            throw new ResourceNotFoundException("Listing not found.");
        }

        Query activeBookingQuery = new Query(Criteria.where("listingId").is(id)
                .and("status").in(List.of(
                        BookingStatus.PENDING, BookingStatus.ACCEPTED, BookingStatus.AWAITING_PAYMENT,
                        BookingStatus.CONFIRMED, BookingStatus.READY_FOR_PICKUP,
                        BookingStatus.IN_PROGRESS, BookingStatus.RETURN_PENDING, BookingStatus.DISPUTED)));
        boolean hasActiveBookings = mongoTemplate.exists(activeBookingQuery, Booking.class);

        listing.safePauseOrArchive(hasActiveBookings);
        mongoTemplate.save(listing);

        String msg = hasActiveBookings
                ? "Active bookings exist on this listing. It has been safely PAUSED from new searches until current bookings finish."
                : "Listing archived.";
        return ResponseEntity.ok(ApiResponse.ok(msg, listing));
    }

    // --- Provider Calendar & Earnings Endpoints (/provider/calendar, /provider/earnings) ---
    @GetMapping("/provider/calendar")
    public ResponseEntity<ApiResponse<ProviderCalendarViewResponse>> getProviderCalendar(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String listingId) {
        String uid = principal.getUserId();
        Query ruleQ = new Query(Criteria.where("providerUserId").is(uid));
        if (StringUtils.hasText(listingId)) ruleQ.addCriteria(Criteria.where("listingId").is(listingId));

        Query blockQ = new Query(Criteria.where("providerUserId").is(uid)
                .and("endAt").gte(Instant.now().minus(Duration.ofDays(7))));
        if (StringUtils.hasText(listingId)) blockQ.addCriteria(Criteria.where("listingId").is(listingId));

        Query bookingQ = new Query(Criteria.where("providerUserId").is(uid)
                .and("status").in(List.of(BookingStatus.CONFIRMED, BookingStatus.READY_FOR_PICKUP, BookingStatus.IN_PROGRESS, BookingStatus.RETURN_PENDING)));

        return ResponseEntity.ok(ApiResponse.ok("Calendar loaded.", ProviderCalendarViewResponse.builder()
                .weeklyRules(mongoTemplate.find(ruleQ, AvailabilityRule.class))
                .activeBlocks(mongoTemplate.find(blockQ, AvailabilityBlock.class))
                .scheduledBookings(mongoTemplate.find(bookingQ, Booking.class))
                .build()));
    }

    @PutMapping("/provider/calendar/rules")
    public ResponseEntity<ApiResponse<AvailabilityRule>> upsertCalendarRule(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody AvailabilityRule ruleReq) {
        Query q = new Query(Criteria.where("providerUserId").is(principal.getUserId())
                .and("listingId").is(ruleReq.getListingId()));
        AvailabilityRule existing = mongoTemplate.findOne(q, AvailabilityRule.class);
        if (existing != null) ruleReq.setId(existing.getId());
        ruleReq.setProviderUserId(principal.getUserId());
        ruleReq.setUpdatedAt(Instant.now());
        return ResponseEntity.ok(ApiResponse.ok("Availability rules saved.", mongoTemplate.save(ruleReq)));
    }

    @PostMapping("/provider/calendar/blocks")
    public ResponseEntity<ApiResponse<AvailabilityBlock>> createManualCalendarBlock(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateManualBlockRequest req) {
        if (!req.getEndAt().isAfter(req.getStartAt())) {
            throw new BusinessRuleException("INVALID_DATE_RANGE", "End time must be after start time.");
        }
        AvailabilityBlock block = AvailabilityBlock.builder()
                .providerUserId(principal.getUserId())
                .listingId(req.getListingId())
                .blockType("PROVIDER_PERSONAL_OFF")
                .quantityBlocked(1)
                .startAt(req.getStartAt())
                .endAt(req.getEndAt())
                .notes(req.getNotes())
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Blocked dates added.", mongoTemplate.save(block)));
    }

    @DeleteMapping("/provider/calendar/blocks/{blockId}")
    public ResponseEntity<ApiResponse<String>> removeManualCalendarBlock(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String blockId) {
        AvailabilityBlock block = mongoTemplate.findById(blockId, AvailabilityBlock.class);
        if (block == null || !block.getProviderUserId().equals(principal.getUserId())) {
            throw new ResourceNotFoundException("Block not found.");
        }
        if ("CONFIRMED_BOOKING".equals(block.getBlockType())) {
            throw new BusinessRuleException("CANNOT_DELETE_BOOKING_BLOCK", "Cannot delete a block tied to a confirmed booking.");
        }
        mongoTemplate.remove(block);
        return ResponseEntity.ok(ApiResponse.ok("Calendar block removed.", blockId));
    }

    @GetMapping("/provider/earnings")
    public ResponseEntity<ApiResponse<ProviderEarningsResponse>> getProviderEarnings(
            @AuthenticationPrincipal UserPrincipal principal) {
        String uid = principal.getUserId();
        List<Payout> payouts = mongoTemplate.find(
                new Query(Criteria.where("providerUserId").is(uid)).with(Sort.by(Sort.Direction.DESC, "createdAt")),
                Payout.class);

        double paidTotal = payouts.stream().filter(p -> "PAID".equals(p.getStatus()))
                .mapToDouble(Payout::getNetPayoutAmount).sum();
        double queuedTotal = payouts.stream().filter(p -> "QUEUED".equals(p.getStatus()))
                .mapToDouble(Payout::getNetPayoutAmount).sum();

        List<Booking> activeBookings = mongoTemplate.find(
                new Query(Criteria.where("providerUserId").is(uid)
                        .and("status").in(List.of(BookingStatus.CONFIRMED, BookingStatus.IN_PROGRESS, BookingStatus.RETURN_PENDING))),
                Booking.class);
        double activeEscrow = activeBookings.stream()
                .mapToDouble(b -> b.getPricingSnapshot().getNetProviderPayoutEstimate()).sum();

        List<String> bookingIds = activeBookings.stream().map(Booking::getId).collect(Collectors.toList());
        List<EscrowLedger> ledgers = bookingIds.isEmpty() ? List.of() : mongoTemplate.find(
                new Query(Criteria.where("bookingId").in(bookingIds)).with(Sort.by(Sort.Direction.DESC, "createdAt")).limit(30),
                EscrowLedger.class);

        return ResponseEntity.ok(ApiResponse.ok("Provider earnings loaded.", ProviderEarningsResponse.builder()
                .totalPaidOutAmount(paidTotal)
                .queuedForPayoutAmount(queuedTotal)
                .activeEscrowLockedAmount(activeEscrow)
                .payouts(payouts)
                .recentLedgerEntries(ledgers)
                .build()));
    }

    // --- Public Search, Map Markers & Listing Detail ---
    @GetMapping("/listings/search")
    public ResponseEntity<ApiResponse<List<PublicListingDetailResponse>>> searchListings(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) ListingType listingType,
            @RequestParam(required = false) String categoryId,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(defaultValue = "10.0") Double radiusKm,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Double minRating,
            @RequestParam(defaultValue = "NEWEST") String sortBy,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        int safeSize = Math.min(Math.max(size, 1), 50);
        Query query = new Query(Criteria.where("publicationStatus").is(PublicationStatus.PUBLISHED));

        if (listingType != null) query.addCriteria(Criteria.where("listingType").is(listingType));
        if (StringUtils.hasText(categoryId)) query.addCriteria(Criteria.where("categoryId").is(categoryId));
        if (StringUtils.hasText(city)) query.addCriteria(Criteria.where("location.city").regex("^" + city + "$", "i"));
        if (StringUtils.hasText(keyword)) {
            query.addCriteria(new Criteria().orOperator(
                    Criteria.where("title").regex(keyword, "i"),
                    Criteria.where("description").regex(keyword, "i")
            ));
        }
        if (minRating != null) {
            query.addCriteria(Criteria.where("reviewSummary.averageRating").gte(minRating));
        }
        if (minPrice != null || maxPrice != null) {
            double low = minPrice != null ? minPrice : 0.0;
            double high = maxPrice != null ? maxPrice : Double.MAX_VALUE;
            query.addCriteria(new Criteria().orOperator(
                    Criteria.where("pricing.dailyRate").gte(low).lte(high),
                    Criteria.where("pricing.baseServiceFee").gte(low).lte(high),
                    Criteria.where("pricing.hourlyRate").gte(low).lte(high)
            ));
        }
        if (lat != null && lng != null) {
            query.addCriteria(Criteria.where("location.geo")
                    .nearSphere(new Point(lng, lat))
                    .maxDistance(radiusKm / 6378.1));
        }

        Sort sort = switch (sortBy.toUpperCase()) {
            case "PRICE_ASC" -> Sort.by(Sort.Direction.ASC, "pricing.dailyRate", "pricing.baseServiceFee");
            case "PRICE_DESC" -> Sort.by(Sort.Direction.DESC, "pricing.dailyRate", "pricing.baseServiceFee");
            case "RATING_DESC" -> Sort.by(Sort.Direction.DESC, "reviewSummary.averageRating");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };

        query.with(PageRequest.of(page, safeSize, sort));
        List<PublicListingDetailResponse> mapped = mongoTemplate.find(query, Listing.class).stream()
                .map(this::toMaskedPublicListingDto)
                .collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.ok("Search completed.", mapped));
    }

    @GetMapping("/listings/map-markers")
    public ResponseEntity<ApiResponse<List<MapMarkerDto>>> getMapMarkers(
            @RequestParam Double lat,
            @RequestParam Double lng,
            @RequestParam(defaultValue = "15.0") Double radiusKm,
            @RequestParam(required = false) ListingType listingType) {
        Query query = new Query(Criteria.where("publicationStatus").is(PublicationStatus.PUBLISHED)
                .and("location.geo").nearSphere(new Point(lng, lat)).maxDistance(radiusKm / 6378.1));
        if (listingType != null) query.addCriteria(Criteria.where("listingType").is(listingType));
        query.limit(100);

        List<MapMarkerDto> markers = mongoTemplate.find(query, Listing.class).stream()
                .map(l -> MapMarkerDto.builder()
                        .listingId(l.getId())
                        .listingType(l.getListingType())
                        .title(l.getTitle())
                        .primaryRate(l.getPricing().getDailyRate() != null
                                ? l.getPricing().getDailyRate() : l.getPricing().getBaseServiceFee())
                        .rateUnit(l.getListingType() == ListingType.ITEM ? "DAY" : "SERVICE")
                        .latitude(l.getLocation().getGeo().getY())
                        .longitude(l.getLocation().getGeo().getX())
                        .serviceRadiusKm(l.getServiceDetails() != null ? l.getServiceDetails().getServiceRadiusKm() : null)
                        .averageRating(l.getReviewSummary().getAverageRating())
                        .build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok("Map markers fetched.", markers));
    }

    @GetMapping("/listings/{id}")
    public ResponseEntity<ApiResponse<PublicListingDetailResponse>> getListingDetail(@PathVariable String id) {
        Listing listing = mongoTemplate.findById(id, Listing.class);
        if (listing == null || listing.getPublicationStatus() != PublicationStatus.PUBLISHED) {
            throw new ResourceNotFoundException("Listing not found or unavailable.");
        }
        return ResponseEntity.ok(ApiResponse.ok("Listing details fetched.", toMaskedPublicListingDto(listing)));
    }

    private Listing saveOrUpdateListingInternal(String providerUserId, String existingId, UpsertListingRequest req) {
        Listing listing = existingId != null ? mongoTemplate.findById(existingId, Listing.class) : new Listing();
        if (existingId != null && (listing == null || !listing.getProviderUserId().equals(providerUserId))) {
            throw new ResourceNotFoundException("Listing not found or not owned by you.");
        }
        listing.setListingType(req.getListingType());
        listing.setProviderUserId(providerUserId);
        listing.setOrganizationId(req.getOrganizationId());
        listing.setBranchId(req.getBranchId());
        listing.setCategoryId(req.getCategoryId());
        listing.setTitle(req.getTitle().trim());
        if (listing.getSlug() == null) {
            listing.setSlug(req.getTitle().toLowerCase().replaceAll("[^a-z0-9]+", "-") + "-" + (System.currentTimeMillis() % 10000));
        }
        listing.setDescription(req.getDescription());
        listing.setImages(req.getImages());
        listing.setLocation(Listing.ListingLocation.builder()
                .addressLine(req.getAddressLine())
                .publicAreaLabel(req.getPublicAreaLabel())
                .city(req.getCity())
                .district(req.getDistrict())
                .geo(new GeoJsonPoint(req.getLongitude(), req.getLatitude()))
                .build());
        listing.setPricing(req.getPricing());
        listing.setInstantBookingEnabled(Boolean.TRUE.equals(req.getInstantBookingEnabled()));
        listing.setCancellationPolicy(req.getCancellationPolicy() != null ? req.getCancellationPolicy() : CancellationPolicy.FLEXIBLE_2H);
        listing.setCustomAttributes(req.getCustomAttributes() != null ? req.getCustomAttributes() : new HashMap<>());
        listing.setItemDetails(req.getItemDetails());
        listing.setServiceDetails(req.getServiceDetails());
        listing.validatePolymorphicIntegrity();
        if (req.isPublishImmediately()) {
            listing.setPublicationStatus(PublicationStatus.PUBLISHED);
        } else if (listing.getPublicationStatus() == null) {
            listing.setPublicationStatus(PublicationStatus.DRAFT);
        }
        return mongoTemplate.save(listing);
    }

    private PublicListingDetailResponse toMaskedPublicListingDto(Listing l) {
        return PublicListingDetailResponse.builder()
                .id(l.getId())
                .listingType(l.getListingType())
                .categoryId(l.getCategoryId())
                .title(l.getTitle())
                .slug(l.getSlug())
                .description(l.getDescription())
                .images(l.getImages())
                .publicAreaLabel(l.getLocation().getPublicAreaLabel())
                .city(l.getLocation().getCity())
                .district(l.getLocation().getDistrict())
                .approximateLatitude(l.getLocation().getGeo().getY())
                .approximateLongitude(l.getLocation().getGeo().getX())
                .pricing(l.getPricing())
                .instantBookingEnabled(l.getInstantBookingEnabled())
                .cancellationPolicy(l.getCancellationPolicy())
                .customAttributes(l.getCustomAttributes())
                .itemDetails(l.getItemDetails())
                .serviceDetails(l.getServiceDetails())
                .reviewSummary(l.getReviewSummary())
                .publicationStatus(l.getPublicationStatus())
                .build();
    }
}
