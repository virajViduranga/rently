package com.rently.rently_backend.service;

import com.rently.rently_backend.dto.MarketplaceDtos.*;
import com.rently.rently_backend.exception.BusinessRuleException;
import com.rently.rently_backend.exception.ResourceNotFoundException;
import com.rently.rently_backend.model.*;
import com.rently.rently_backend.model.enums.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;

@Service
@RequiredArgsConstructor
public class QuoteAndBroadcastService {

    private final MongoTemplate mongoTemplate;
    private final NotificationService notificationService;

    @Transactional
    public Quote requestServiceQuote(String customerId, CreateQuoteRequestDto req) {
        Listing listing = mongoTemplate.findById(req.getListingId(), Listing.class);
        if (listing == null || listing.getPublicationStatus() != PublicationStatus.PUBLISHED) {
            throw new ResourceNotFoundException("Service listing not available.");
        }
        if (listing.getProviderUserId().equals(customerId)) {
            throw new BusinessRuleException("SELF_QUOTE_NOT_ALLOWED", "You cannot request a quote from your own listing.");
        }

        Quote quote = Quote.builder()
                .customerId(customerId)
                .providerUserId(listing.getProviderUserId())
                .listingId(listing.getId())
                .broadcastRequestId(req.getBroadcastRequestId())
                .scopeSummary(req.getScopeRequirements())
                .taskPhotosFromCustomer(req.getTaskPhotosFromCustomer())
                .proposedStartAt(req.getPreferredStartAt())
                .status("REQUESTED")
                .expiresAt(Instant.now().plus(Duration.ofDays(3)))
                .build();
        quote = mongoTemplate.save(quote);

        notificationService.notifyUser(
                listing.getProviderUserId(),
                "QUOTE_REQUEST_RECEIVED",
                "New Service Quote Request",
                "A customer requested a custom quote for '" + listing.getTitle() + "'.",
                "/provider/quotes/" + quote.getId());

        return quote;
    }

    @Transactional
    public Quote respondWithItemizedQuote(String providerUserId, String quoteId, RespondQuoteDto req) {
        Quote quote = mongoTemplate.findById(quoteId, Quote.class);
        if (quote == null || !quote.getProviderUserId().equals(providerUserId)) {
            throw new ResourceNotFoundException("Quote not found.");
        }
        quote.setScopeSummary(req.getScopeSummary());
        quote.setLineItems(req.getLineItems());
        quote.recalculateTotal();
        quote.setEstimatedDurationMinutes(req.getEstimatedDurationMinutes());
        quote.setProposedStartAt(req.getProposedStartAt());
        quote.setExpiresAt(req.getExpiresAt());
        quote.setRevisionNumber(quote.getRevisionNumber() + 1);
        quote.setStatus("SENT");
        quote = mongoTemplate.save(quote);

        notificationService.notifyUser(
                quote.getCustomerId(),
                "QUOTE_RECEIVED",
                "Service Quote Ready (" + quote.getCurrency() + " " + quote.getTotalAmount() + ")",
                "Review and accept your locked service estimate before it expires.",
                "/customer/quotes/" + quote.getId());

        return quote;
    }

    @Transactional
    public Quote acceptOrDeclineQuote(String customerId, String quoteId, boolean accept) {
        Quote quote = mongoTemplate.findById(quoteId, Quote.class);
        if (quote == null || !quote.getCustomerId().equals(customerId)) {
            throw new ResourceNotFoundException("Quote not found.");
        }
        if (!"SENT".equals(quote.getStatus()) || quote.getExpiresAt().isBefore(Instant.now())) {
            throw new BusinessRuleException("QUOTE_EXPIRED", "This quote has expired or cannot be modified.");
        }

        quote.setStatus(accept ? "ACCEPTED" : "DECLINED_PRICE_MISMATCH");
        quote = mongoTemplate.save(quote);

        notificationService.notifyUser(
                quote.getProviderUserId(),
                accept ? "QUOTE_ACCEPTED" : "QUOTE_DECLINED",
                accept ? "Customer Accepted Your Quote!" : "Quote Declined",
                accept ? "The customer accepted your quote and is proceeding to booking."
                       : "The customer declined the quote estimate.",
                "/provider/quotes/" + quote.getId());

        return quote;
    }

    @Transactional
    public BroadcastRequest createBroadcastRequest(String customerId, BroadcastRequest request) {
        request.setCustomerId(customerId);
        request.setStatus("OPEN");
        if (request.getExpiresAt() == null) {
            request.setExpiresAt(Instant.now().plus(Duration.ofHours(24)));
        }
        return mongoTemplate.save(request);
    }
}

