package com.rently.rently_backend.dto;

import com.rently.rently_backend.model.*;
import com.rently.rently_backend.model.enums.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class MarketplaceDtos {

    // --- 3.1 Auth, Session, KYC & Organization DTOs ---
    @Data
    public static class RegisterRequest {
        @Email(message = "Valid email is required")
        @NotBlank
        private String email;
        @Pattern(regexp = "^(\\+94|0)?[0-9]{9}$", message = "Valid Sri Lankan phone number required")
        private String phone;
        @NotBlank
        @Size(min = 8, max = 72, message = "Password must be 8-72 characters")
        private String password;
        @NotBlank
        private String firstName;
        @NotBlank
        private String lastName;
        @NotBlank
        private String verificationChannel; // EMAIL_OTP or PHONE_OTP
    }

    @Data
    public static class VerifyContactOtpRequest {
        @NotBlank
        private String emailOrPhone;
        @NotBlank
        private String otpCode;
    }

    @Data
    public static class LoginRequest {
        @NotBlank
        private String emailOrPhone;
        @NotBlank
        private String password;
        private String deviceId;
        private String platform; // WEB, IOS, ANDROID
    }

    @Data
    public static class RefreshTokenRequest {
        @NotBlank
        private String refreshToken;
    }

    @Data
    public static class LogoutRequest {
        private String refreshToken;
    }

    @Data
    @Builder
    public static class AuthTokenResponse {
        private String accessToken;
        private String refreshToken;
        private long expiresInSeconds;
        private String userId;
        private String displayName;
        private Set<Role> roles;
        private String activeMode;
        private String providerStatus;
    }

    @Data
    public static class PasswordResetRequestDto {
        @NotBlank
        private String emailOrPhone;
    }

    @Data
    public static class PasswordResetConfirmDto {
        @NotBlank
        private String emailOrPhone;
        @NotBlank
        private String resetToken;
        @NotBlank
        @Size(min = 8, max = 72)
        private String newPassword;
    }

    @Data
    public static class UpdateProfileRequest {
        @Size(max = 60)
        private String firstName;
        @Size(max = 60)
        private String lastName;
        @Size(max = 80)
        private String displayName;
        private String avatarUrl;
        @Size(max = 500)
        private String bio;
        private String preferredLanguage; // en, si, ta
        private String addressLine;
        private String city;
        private String district;
        private Double latitude;
        private Double longitude;
    }

    @Data
    public static class SwitchActiveModeRequest {
        @NotBlank
        private String targetMode; // CUSTOMER, PROVIDER, ORGANIZATION
    }

    @Data
    @Builder
    public static class PublicUserProfileResponse {
        private String userId;
        private String displayName;
        private String avatarUrl;
        private String bio;
        private String city;
        private Instant memberSince;
        private String providerStatus;
        private boolean emailVerified;
        private boolean phoneVerified;
        private boolean identityVerified;
        private boolean tradeLicenseVerified;
        private Double trustScore;
        private Integer completedBookingsCount;
        private Double responseRate;
        private Double onTimeReturnRate;
    }

    @Data
    public static class ProviderOnboardingRequest {
        @NotNull
        private Role requestedProviderRole;
        @AssertTrue(message = "You must accept the provider terms and marketplace policies")
        private boolean acceptedProviderTerms;
        @NotBlank
        private String verificationType; // NIC_IDENTITY, DRIVING_LICENSE, PASSPORT
        @NotBlank
        private String documentNumber;
        @NotBlank
        private String frontImageUrl;
        private String backImageUrl;
        @NotBlank
        private String selfieImageUrl;
        private List<String> tradeCertificateUrls;
        @NotBlank
        private String bankName;
        @NotBlank
        private String branchCode;
        @NotBlank
        private String accountHolderName;
        @NotBlank
        private String accountNumber;
    }

    @Data
    public static class RetryKycFieldRequest {
        @NotBlank
        private String fieldName; // frontImageUrl, backImageUrl, selfieImageUrl
        @NotBlank
        private String newImageUrl;
    }

    @Data
    public static class CreateOrganizationRequest {
        @NotBlank
        private String name;
        private String businessRegistrationNumber;
        private String taxIdentificationNumber;
        private String logoUrl;
        private String bannerUrl;
        private List<Organization.Branch> branches;
    }

    @Data
    public static class InviteOrgMemberRequest {
        @NotBlank
        private String userId;
        @NotNull
        private OrgRole role;
        @NotEmpty
        private Set<OrgPermission> permissions;
        private List<String> assignedBranchIds;
    }

    // --- 3.2 Listing, Calendar & Earnings DTOs ---
    @Data
    public static class UpsertListingRequest {
        @NotNull
        private ListingType listingType;
        @NotBlank
        private String categoryId;
        private String organizationId;
        private String branchId;
        @NotBlank
        @Size(min = 5, max = 120)
        private String title;
        @NotBlank
        @Size(min = 20, max = 4000)
        private String description;
        @NotEmpty
        private List<Listing.ListingImage> images;
        @NotBlank
        private String addressLine;
        @NotBlank
        private String publicAreaLabel;
        @NotBlank
        private String city;
        @NotBlank
        private String district;
        @NotNull
        @DecimalMin("-90.0") @DecimalMax("90.0")
        private Double latitude;
        @NotNull
        @DecimalMin("-180.0") @DecimalMax("180.0")
        private Double longitude;
        @NotNull
        private Listing.Pricing pricing;
        private Boolean instantBookingEnabled;
        private CancellationPolicy cancellationPolicy;
        private Map<String, Object> customAttributes;
        private Listing.ItemDetails itemDetails;
        private Listing.ServiceDetails serviceDetails;
        private boolean publishImmediately = false;
    }

    @Data
    @Builder
    public static class PublicListingDetailResponse {
        private String id;
        private ListingType listingType;
        private String categoryId;
        private String title;
        private String slug;
        private String description;
        private List<Listing.ListingImage> images;
        private String publicAreaLabel;
        private String city;
        private String district;
        private Double approximateLatitude;
        private Double approximateLongitude;
        private Listing.Pricing pricing;
        private Boolean instantBookingEnabled;
        private CancellationPolicy cancellationPolicy;
        private Map<String, Object> customAttributes;
        private Listing.ItemDetails itemDetails;
        private Listing.ServiceDetails serviceDetails;
        private Listing.ReviewSummary reviewSummary;
        private PublicUserProfileResponse providerSummary;
        private PublicationStatus publicationStatus;
    }

    @Data
    @Builder
    public static class MapMarkerDto {
        private String listingId;
        private ListingType listingType;
        private String title;
        private Double primaryRate;
        private String rateUnit;
        private Double latitude;
        private Double longitude;
        private Double serviceRadiusKm;
        private Double averageRating;
    }

    @Data
    public static class CreateManualBlockRequest {
        private String listingId;
        @NotNull
        private Instant startAt;
        @NotNull
        private Instant endAt;
        private String notes;
    }

    @Data
    @Builder
    public static class ProviderCalendarViewResponse {
        private List<AvailabilityRule> weeklyRules;
        private List<AvailabilityBlock> activeBlocks;
        private List<Booking> scheduledBookings;
    }

    @Data
    @Builder
    public static class ProviderEarningsResponse {
        private Double totalPaidOutAmount;
        private Double queuedForPayoutAmount;
        private Double activeEscrowLockedAmount;
        private List<Payout> payouts;
        private List<EscrowLedger> recentLedgerEntries;
    }

    // --- 3.3 Quote, Broadcast & Booking Lifecycle DTOs ---
    @Data
    public static class CreateQuoteRequestDto {
        @NotBlank
        private String listingId;
        @NotBlank
        @Size(min = 10, max = 2000)
        private String scopeRequirements;
        private List<String> taskPhotosFromCustomer;
        @NotNull
        private Instant preferredStartAt;
        private String broadcastRequestId;
    }

    @Data
    public static class RespondQuoteDto {
        @NotBlank
        private String scopeSummary;
        @NotEmpty
        private List<Quote.QuoteLineItem> lineItems;
        @NotNull
        @Positive
        private Integer estimatedDurationMinutes;
        @NotNull
        private Instant proposedStartAt;
        @NotNull
        private Instant expiresAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateBroadcastRequestDto {
        @NotNull
        private ListingType requestType;
        @NotBlank
        private String categoryId;
        @NotBlank
        @Size(min = 5, max = 140)
        private String title;
        @NotBlank
        @Size(min = 10, max = 1500)
        private String description;
        private List<String> mediaUrls;
        @NotNull
        private Instant neededFromAt;
        private Instant neededUntilAt;
        private Double maxBudget;
        @NotNull
        private Double latitude;
        @NotNull
        private Double longitude;
        @Builder.Default
        private Double radiusKm = 15.0;
    }

    @Data
    public static class PriceCalculationRequest {
        @NotBlank
        private String listingId;
        private String quoteId;
        @NotNull
        private Instant startAt;
        @NotNull
        private Instant endAt;
        @Min(1)
        private int quantity = 1;
        @NotNull
        private FulfillmentMethod fulfillmentMethod;
        private Double deliveryDistanceKm;
    }

    @Data
    @Builder
    public static class PriceCalculationResponse {
        private String listingId;
        private String currency;
        private long totalHours;
        private long totalDays;
        private Double baseAmount;
        private Double deliveryOrTravelFee;
        private Double platformFeeAmount;
        private Double securityDepositAmount;
        private Double totalPayableNow;
        private Double estimatedProviderNetPayout;
        private boolean isAvailableForSelectedDates;
        private String unavailabilityReason;
    }

    @Data
    public static class CreateBookingRequest {
        @NotBlank
        private String listingId;
        private String quoteId;
        @Min(1)
        private int quantity = 1;
        @NotNull
        private Instant requestedStartAt;
        @NotNull
        private Instant requestedEndAt;
        @NotNull
        private FulfillmentMethod fulfillmentMethod;
        private String handoverAddress;
        private Double handoverLat;
        private Double handoverLng;
        private String problemDescription;
        private List<String> customerTaskMediaUrls;
    }

    @Data
    @Builder
    public static class BookingFullDetailResponse {
        private Booking booking;
        private Deposit deposit;
        private List<HandoverInspection> inspections;
        private List<BookingEvent> timelineEvents;
        private Dispute activeDispute;
    }

    @Data
    public static class ProviderBookingDecisionRequest {
        @NotBlank
        private String decision; // ACCEPT, DECLINE, PROPOSE_NEW_TIME
        private String reasonOrNotes;
        private Instant proposedStartAt;
        private Instant proposedEndAt;
    }

    @Data
    public static class EscrowPaymentCaptureRequest {
        @NotBlank
        private String paymentMethod; // CARD, MOBILE_WALLET, VERIFIED_CASH_ESCROW
        @NotBlank
        private String idempotencyKey;
        private String cardLast4;
    }

    @Data
    public static class HandoverStartRequest {
        @NotBlank
        private String qrOrPinCode;
        @NotNull
        private Boolean workingTestPassed;
        @NotEmpty(message = "At least one timestamped condition photo is required")
        private List<HandoverInspection.MediaProofItem> mediaProof;
        private List<HandoverInspection.AccessoryCheck> accessoriesChecklist;
        private String preExistingDamageNotes;
    }

    @Data
    public static class RejectAtHandoverRequest {
        @NotBlank
        private String reasonCode;
        @NotBlank
        private String description;
        @NotEmpty
        private List<HandoverInspection.MediaProofItem> proofMedia;
    }

    @Data
    public static class ReportBreakdownRequest {
        @NotBlank
        private String description;
        @NotEmpty
        private List<HandoverInspection.MediaProofItem> proofMedia;
    }

    @Data
    public static class BookingChangeOrExtendRequest {
        @NotNull
        private Instant newStartAt;
        @NotNull
        private Instant newEndAt;
        private String reason;
    }

    @Data
    public static class ExtraMaterialReceiptRequest {
        @NotBlank
        private String itemName;
        @NotNull
        @Positive
        private Double amount;
        @NotBlank
        private String receiptImageUrl;
    }

    @Data
    public static class ReturnOrCompleteRequest {
        private String qrOrPinCode;
        @NotEmpty
        private List<HandoverInspection.MediaProofItem> postConditionMedia;
        private String conditionOrCompletionNotes;
    }

    @Data
    public static class ConfirmCompletionOrClaimDamageRequest {
        @NotNull
        private Boolean allGoodReleaseDeposit;
        private String damageOrIssueDescription;
        @PositiveOrZero
        private Double claimedDeductionAmount;
        private List<HandoverInspection.MediaProofItem> evidenceMedia;
    }

    // --- 3.4 Messaging, Reviews, Support, Reports & Admin DTOs ---
    @Data
    public static class StartConversationRequest {
        private String listingId;
        private String bookingId;
        @NotBlank
        private String recipientUserId;
        @NotBlank
        private String initialMessage;
    }

    @Data
    public static class SendMessageRequest {
        @NotBlank
        private String text;
        private List<String> attachments;
        private Map<String, Object> structuredPayload;
    }

    @Data
    public static class CreateReviewRequest {
        @NotBlank
        private String bookingId;
        @Min(1) @Max(5)
        private int rating;
        private Review.SubRatings subRatings;
        @Size(max = 1500)
        private String comment;
        private List<String> photoUrls;
    }

    @Data
    public static class ReplyToReviewRequest {
        @NotBlank
        @Size(max = 1000)
        private String replyText;
    }

    @Data
    public static class CreateReportRequest {
        @NotBlank
        private String targetType; // LISTING, USER, MESSAGE, REVIEW
        @NotBlank
        private String targetId;
        @NotBlank
        private String reasonCategory;
        @NotBlank
        private String description;
        private List<String> evidenceUrls;
    }

    @Data
    public static class CreateSupportTicketRequest {
        private String bookingId;
        @NotBlank
        private String category; // SOS_SAFETY_EMERGENCY, HANDOVER_QR_ISSUE, PAYMENT_OR_REFUND_INQUIRY, GENERAL_INQUIRY
        @NotBlank
        private String priority; // LOW, NORMAL, HIGH, URGENT_SOS
        @NotBlank
        private String subject;
        @NotBlank
        private String description;
        private Double sosLatitude;
        private Double sosLongitude;
    }

    @Data
    public static class UploadDisputeEvidenceRequest {
        @NotEmpty
        private List<String> evidenceUrls;
        private String notes;
    }

    @Data
    @Builder
    public static class CustomerDashboardResponse {
        private List<Booking> upcomingBookings;
        private List<Booking> activeBookings;
        private List<String> actionItems;
        private List<Quote> pendingQuotes;
        private List<Favorite> savedFavorites;
        private long unreadNotificationsCount;
        private List<SupportTicket> openSupportTickets;
    }

    @Data
    @Builder
    public static class ProviderDashboardResponse {
        private List<Booking> pendingApprovalRequests;
        private List<Booking> upcomingFulfillments;
        private List<Booking> activeRentalsAndServices;
        private Map<String, Long> listingCountsByStatus;
        private Double totalEarnedThisMonth;
        private Double pendingEscrowBalance;
        private Double availableForPayout;
    }

    @Data
    @Builder
    public static class AdminDashboardResponse {
        private long totalUsers;
        private long pendingProviderKycCount;
        private long pendingModerationListingsCount;
        private long openReportsCount;
        private long openDisputesCount;
        private List<Booking> stuckOrOverdueBookingsAlert;
    }

    @Data
    @Builder
    public static class AdminDisputeInspectResponse {
        private Dispute dispute;
        private Booking booking;
        private Deposit deposit;
        private HandoverInspection preHandoverInspection;
        private HandoverInspection postReturnInspection;
        private List<Message> chatTranscript;
    }

    @Data
    public static class RequestAdditionalProofDto {
        @NotBlank
        private String targetUserId;
        @NotBlank
        private String promptMessage;
    }

    @Data
    public static class ResolveDisputeRequest {
        @NotBlank
        private String outcome; // REFUND_FULL, PARTIAL_REFUND_SPLIT, DEPOSIT_RELEASE, AGREED_DEDUCTION, NO_ADJUSTMENT
        @NotNull @PositiveOrZero
        private Double customerRefundAmount;
        @NotNull @PositiveOrZero
        private Double providerPayoutAmount;
        @NotNull @PositiveOrZero
        private Double platformFeeRetainedAmount;
        private String strikeIssuedToUserId;
        @NotBlank
        private String justificationSummary;
    }

    @Data
    public static class AdminKycReviewRequest {
        @NotBlank
        private String decision; // APPROVE, REJECT_RETRYABLE, REJECT_FINAL
        private List<VerificationRecord.FailedField> failedFields;
    }

    @Data
    public static class AdminListingModerationRequest {
        @NotBlank
        private String action; // APPROVE, REJECT, HIDE, PAUSE
        @NotBlank
        private String reason;
    }

    @Data
    public static class AdminUpdateUserStatusRequest {
        @NotNull
        private UserStatus userStatus;
        @NotBlank
        private String providerStatus; // NONE, PENDING, ACTIVE, RESTRICTED, SUSPENDED
        @NotBlank
        private String reason;
    }

    @Data
    public static class AdminReassignBookingRequest {
        @NotBlank
        private String newProviderUserId;
        @NotBlank
        private String newListingId;
        @NotBlank
        private String reason;
    }
}
