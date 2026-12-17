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

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ListingAndCalendarService {

    private static final List<String> RESTRICTED_KEYWORDS = List.of(
            "weapon", "explosive", "firearm", "illegal", "narcotic", "counterfeit");

    private final MongoTemplate mongoTemplate;
    private final NotificationService notificationService;

    @Transactional
    public Listing createOrUpdateListing(String providerUserId, String existingListingId, UpsertListingRequest req) {
        User provider = mongoTemplate.findById(providerUserId, User.class);
        if (provider == null || !"ACTIVE".equals(provider.getProviderStatus())) {
            throw new BusinessRuleException("PROVIDER_NOT_ACTIVE",
                    "Your provider account must be ACTIVE to create or edit listings.");
        }

        Listing listing = existingListingId != null
                ? mongoTemplate.findById(existingListingId, Listing.class)
                : new Listing();

        if (existingListingId != null && (listing == null || !listing.getProviderUserId().equals(providerUserId))) {
            throw new ResourceNotFoundException("Listing not found or not owned by you.");
        }

        listing.setListingType(req.getListingType());
        listing.setProviderUserId(providerUserId);
        listing.setOrganizationId(req.getOrganizationId());
        listing.setBranchId(req.getBranchId());
        listing.setCategoryId(req.getCategoryId());
        listing.setTitle(req.getTitle().trim());
        if (listing.getSlug() == null) {
            listing.setSlug(req.getTitle().toLowerCase().replaceAll("[^a-z0-9]+", "-")
                    + "-" + (System.currentTimeMillis() % 100000));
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
        listing.setCancellationPolicy(req.getCancellationPolicy() != null
                ? req.getCancellationPolicy() : CancellationPolicy.FLEXIBLE_2H);
        listing.setCustomAttributes(req.getCustomAttributes() != null ? req.getCustomAttributes() : new HashMap<>());
        listing.setItemDetails(req.getItemDetails());
        listing.setServiceDetails(req.getServiceDetails());

        // Enforce polymorphic integrity (ITEM vs SERVICE)
        listing.validatePolymorphicIntegrity();

        // Automated moderation screening (FR-ITEM-11)
        List<String> matchedFlags = screenListingForRisk(listing);
        double riskScore = matchedFlags.isEmpty() ? 0.05 : 0.85;
        listing.setModerationMeta(Listing.ModerationMeta.builder()
                .riskScore(riskScore)
                .flaggedKeywords(matchedFlags)
                .build());

        if (req.isPublishImmediately()) {
            listing.setPublicationStatus(matchedFlags.isEmpty()
                    ? PublicationStatus.PUBLISHED : PublicationStatus.PENDING_MODERATION);
        } else if (listing.getPublicationStatus() == null) {
            listing.setPublicationStatus(PublicationStatus.DRAFT);
        }

        return mongoTemplate.save(listing);
    }

    @Transactional
    public Listing safeDeleteOrPauseListing(String providerUserId, String listingId) {
        Listing listing = mongoTemplate.findById(listingId, Listing.class);
        if (listing == null || !listing.getProviderUserId().equals(providerUserId)) {
            throw new ResourceNotFoundException("Listing not found.");
        }

        Query activeBookingsQuery = new Query(Criteria.where("listingId").is(listingId)
                .and("status").in(List.of(
                        BookingStatus.PENDING, BookingStatus.ACCEPTED, BookingStatus.AWAITING_PAYMENT,
                        BookingStatus.CONFIRMED, BookingStatus.READY_FOR_PICKUP,
                        BookingStatus.IN_PROGRESS, BookingStatus.PAUSED_BREAKDOWN,
                        BookingStatus.OVERDUE, BookingStatus.RETURN_PENDING, BookingStatus.DISPUTED)));

        boolean hasActiveBookings = mongoTemplate.exists(activeBookingsQuery, Booking.class);
        listing.safePauseOrArchive(hasActiveBookings);
        return mongoTemplate.save(listing);
    }

    @Transactional
    public AvailabilityRule upsertAvailabilityRule(String providerUserId, AvailabilityRule ruleRequest) {
        Query q = new Query(Criteria.where("providerUserId").is(providerUserId)
                .and("listingId").is(ruleRequest.getListingId()));
        AvailabilityRule existing = mongoTemplate.findOne(q, AvailabilityRule.class);
        if (existing != null) {
            ruleRequest.setId(existing.getId());
        }
        ruleRequest.setProviderUserId(providerUserId);
        ruleRequest.setUpdatedAt(Instant.now());
        return mongoTemplate.save(ruleRequest);
    }

    @Transactional
    public AvailabilityBlock createManualBlock(String providerUserId, String listingId, Instant startAt, Instant endAt, String notes) {
        if (!endAt.isAfter(startAt)) {
            throw new BusinessRuleException("INVALID_DATE_RANGE", "End time must be after start time.");
        }
        AvailabilityBlock block = AvailabilityBlock.builder()
                .providerUserId(providerUserId)
                .listingId(listingId)
                .blockType("PROVIDER_PERSONAL_OFF")
                .quantityBlocked(1)
                .startAt(startAt)
                .endAt(endAt)
                .notes(notes)
                .build();
        return mongoTemplate.save(block);
    }

    private List<String> screenListingForRisk(Listing listing) {
        String combined = (listing.getTitle() + " " + listing.getDescription()).toLowerCase();
        return RESTRICTED_KEYWORDS.stream()
                .filter(combined::contains)
                .collect(Collectors.toList());
    }
}

