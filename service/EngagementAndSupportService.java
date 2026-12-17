package com.rently.rently_backend.service;

import com.rently.rently_backend.dto.MarketplaceDtos.*;
import com.rently.rently_backend.exception.BusinessRuleException;
import com.rently.rently_backend.exception.ResourceNotFoundException;
import com.rently.rently_backend.model.*;
import com.rently.rently_backend.model.enums.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class EngagementAndSupportService {

    // Detects phone numbers or bank account numbers shared before a booking is CONFIRMED
    private static final Pattern OFF_PLATFORM_LEAK_PATTERN = Pattern.compile("(\\+94|0)?[7][0-9]{8}|[0-9]{10,16}");

    private final MongoTemplate mongoTemplate;
    private final NotificationService notificationService;

    @Transactional
    public Message sendMessage(String senderId, String conversationId, String text, List<String> attachments) {
        Conversation conv = mongoTemplate.findById(conversationId, Conversation.class);
        if (conv == null) throw new ResourceNotFoundException("Conversation not found.");

        boolean isParticipant = conv.getParticipants().stream().anyMatch(p -> p.getUserId().equals(senderId));
        if (!isParticipant) {
            throw new BusinessRuleException("FORBIDDEN", "You are not a participant in this conversation.");
        }

        boolean leakDetected = StringUtils.hasText(text) && OFF_PLATFORM_LEAK_PATTERN.matcher(text).find();
        if (leakDetected) {
            conv.setHasOffPlatformWarningTriggered(true);
        }

        Message msg = Message.builder()
                .conversationId(conversationId)
                .senderId(senderId)
                .messageType("TEXT")
                .text(text)
                .attachments(attachments)
                .flaggedForOffPlatformLeak(leakDetected)
                .build();
        msg = mongoTemplate.save(msg);

        conv.setLastMessagePreview(text != null && text.length() > 80 ? text.substring(0, 80) + "..." : text);
        conv.setLastMessageAt(Instant.now());
        mongoTemplate.save(conv);

        return msg;
    }

    /**
     * FR-REV-01..03: Blind two-way review. Reveals immediately once both parties submit,
     * or after 48 hours via the scheduled job, and recalculates the listing's average rating.
     */
    @Transactional
    public Review submitReview(String reviewerId, CreateReviewRequest req) {
        Booking booking = mongoTemplate.findById(req.getBookingId(), Booking.class);
        if (booking == null || booking.getStatus() != BookingStatus.COMPLETED) {
            throw new BusinessRuleException("REVIEW_NOT_ELIGIBLE", "Reviews are only allowed for COMPLETED bookings.");
        }

        boolean isCustomer = reviewerId.equals(booking.getCustomerId());
        boolean isProvider = reviewerId.equals(booking.getProviderUserId());
        if (!isCustomer && !isProvider) {
            throw new BusinessRuleException("FORBIDDEN", "Only booking participants can submit a review.");
        }

        String direction = isCustomer ? "CUSTOMER_TO_PROVIDER" : "PROVIDER_TO_CUSTOMER";
        Query dupQuery = new Query(Criteria.where("bookingId").is(booking.getId()).and("reviewDirection").is(direction));
        if (mongoTemplate.exists(dupQuery, Review.class)) {
            throw new BusinessRuleException("ALREADY_REVIEWED", "You have already submitted a review for this booking.");
        }

        // Check if the other party already submitted their review -> reveal both immediately!
        String oppositeDirection = isCustomer ? "PROVIDER_TO_CUSTOMER" : "CUSTOMER_TO_PROVIDER";
        Review counterpartyReview = mongoTemplate.findOne(
                new Query(Criteria.where("bookingId").is(booking.getId()).and("reviewDirection").is(oppositeDirection)),
                Review.class);

        boolean revealBothNow = (counterpartyReview != null);
        if (revealBothNow) {
            counterpartyReview.setIsBlindRevealed(true);
            mongoTemplate.save(counterpartyReview);
        }

        Review review = Review.builder()
                .bookingId(booking.getId())
                .listingId(booking.getListingId())
                .reviewerId(reviewerId)
                .revieweeId(isCustomer ? booking.getProviderUserId() : booking.getCustomerId())
                .reviewDirection(direction)
                .rating(req.getRating())
                .subRatings(req.getSubRatings())
                .comment(req.getComment())
                .photoUrls(req.getPhotoUrls())
                .isBlindRevealed(revealBothNow)
                .revealAfterAt(Instant.now().plus(Duration.ofHours(48)))
                .moderationStatus("VISIBLE")
                .build();
        review = mongoTemplate.save(review);

        if (revealBothNow) {
            recalculateListingReviewSummary(booking.getListingId());
        }

        return review;
    }

    public void recalculateListingReviewSummary(String listingId) {
        Query q = new Query(Criteria.where("listingId").is(listingId)
                .and("reviewDirection").is("CUSTOMER_TO_PROVIDER")
                .and("isBlindRevealed").is(true)
                .and("moderationStatus").is("VISIBLE"));
        List<Review> visibleReviews = mongoTemplate.find(q, Review.class);

        Listing listing = mongoTemplate.findById(listingId, Listing.class);
        if (listing != null) {
            int count = visibleReviews.size();
            double avg = count == 0 ? 0.0 : visibleReviews.stream()
                    .mapToInt(Review::getRating).average().orElse(0.0);
            listing.setReviewSummary(Listing.ReviewSummary.builder()
                    .averageRating(Math.round(avg * 10.0) / 10.0)
                    .totalReviews(count)
                    .build());
            mongoTemplate.save(listing);
        }
    }
}

