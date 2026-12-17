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
public class AuthAndAccountController {

    private final UserRepository userRepository;
    private final AuthAndAccountService authAndAccountService;
    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordEncoder passwordEncoder;
    private final MongoTemplate mongoTemplate;

    @PostMapping("/auth/register")
    public ResponseEntity<ApiResponse<Map<String, String>>> register(
            @Valid @RequestBody RegisterRequest req) {
        Map<String, String> res = authAndAccountService.registerUser(req);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(
                "Account created. Please verify your contact OTP (portfolio test OTP: 123456).", res));
    }

    @PostMapping("/auth/verify-contact")
    public ResponseEntity<ApiResponse<String>> verifyContactOtp(
            @Valid @RequestBody VerifyContactOtpRequest req) {
        authAndAccountService.verifyContactOtp(req);
        return ResponseEntity.ok(ApiResponse.ok("Contact verified. Account is now ACTIVE.", null));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<ApiResponse<AuthTokenResponse>> login(
            @Valid @RequestBody LoginRequest req,
            HttpServletRequest servletReq) {
        User user = userRepository.findByEmailIgnoreCase(req.getEmailOrPhone())
                .or(() -> userRepository.findByPhone(req.getEmailOrPhone()))
                .orElseThrow(() -> new BusinessRuleException("INVALID_CREDENTIALS", "Invalid email/phone or password."));
        String accessToken = jwtTokenProvider.generateAccessToken(user);
        AuthTokenResponse tokenRes = authAndAccountService.login(
                req, accessToken, servletReq.getRemoteAddr(), servletReq.getHeader("User-Agent"));
        return ResponseEntity.ok(ApiResponse.ok("Signed in.", tokenRes));
    }

    @PostMapping("/auth/refresh")
    public ResponseEntity<ApiResponse<AuthTokenResponse>> refreshAccessToken(
            @Valid @RequestBody RefreshTokenRequest req) {
        String tokenHash = sha256(req.getRefreshToken());
        Query q = new Query(Criteria.where("refreshTokenHash").is(tokenHash).and("isRevoked").is(false));
        UserSession session = mongoTemplate.findOne(q, UserSession.class);
        if (session == null || !session.isActiveSession()) {
            throw new BusinessRuleException("SESSION_EXPIRED", "Refresh token is invalid or expired. Please sign in again.");
        }

        User user = userRepository.findById(session.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        // Rotate refresh token
        String newRawRefresh = UUID.randomUUID() + "-" + UUID.randomUUID();
        session.setRefreshTokenHash(sha256(newRawRefresh));
        session.setLastActiveAt(Instant.now());
        session.setExpiresAt(Instant.now().plus(Duration.ofDays(7)));
        mongoTemplate.save(session);

        String newAccess = jwtTokenProvider.generateAccessToken(user);
        return ResponseEntity.ok(ApiResponse.ok("Session refreshed.", AuthTokenResponse.builder()
                .accessToken(newAccess)
                .refreshToken(newRawRefresh)
                .expiresInSeconds(3600)
                .userId(user.getId())
                .displayName(user.getProfile() != null ? user.getProfile().getDisplayName() : user.getEmail())
                .roles(user.getRoles())
                .activeMode(user.getActiveMode().name())
                .providerStatus(user.getProviderStatus())
                .build()));
    }

    @PostMapping("/auth/logout")
    public ResponseEntity<ApiResponse<String>> logout(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody(required = false) LogoutRequest req) {
        authAndAccountService.logout(principal.getUserId(), req != null ? req.getRefreshToken() : null);
        return ResponseEntity.ok(ApiResponse.ok("Signed out and session revoked.", null));
    }

    @PostMapping("/auth/password-reset/request")
    public ResponseEntity<ApiResponse<String>> requestPasswordReset(
            @Valid @RequestBody PasswordResetRequestDto req) {
        userRepository.findByEmailIgnoreCase(req.getEmailOrPhone())
                .or(() -> userRepository.findByPhone(req.getEmailOrPhone()))
                .ifPresent(user -> {
                    VerificationRecord resetRec = VerificationRecord.builder()
                            .userId(user.getId())
                            .verificationType(VerificationType.PASSWORD_RESET_TOKEN)
                            .status(VerificationStatus.PENDING)
                            .otpOrResetTokenHash(passwordEncoder.encode("RESET-123456"))
                            .tokenExpiresAt(Instant.now().plus(Duration.ofMinutes(15)))
                            .build();
                    mongoTemplate.save(resetRec);
                });
        return ResponseEntity.ok(ApiResponse.ok("If the account exists, a time-limited single-use reset token has been sent.", null));
    }

    @PostMapping("/auth/password-reset/confirm")
    public ResponseEntity<ApiResponse<String>> confirmPasswordReset(
            @Valid @RequestBody PasswordResetConfirmDto req) {
        User user = userRepository.findByEmailIgnoreCase(req.getEmailOrPhone())
                .or(() -> userRepository.findByPhone(req.getEmailOrPhone()))
                .orElseThrow(() -> new BusinessRuleException("INVALID_TOKEN", "Invalid or expired reset token."));

        Query q = new Query(Criteria.where("userId").is(user.getId())
                .and("verificationType").is(VerificationType.PASSWORD_RESET_TOKEN)
                .and("status").is(VerificationStatus.PENDING));
        VerificationRecord rec = mongoTemplate.findOne(q, VerificationRecord.class);

        if (rec == null || rec.getTokenExpiresAt().isBefore(Instant.now())
                || !passwordEncoder.matches(req.getResetToken(), rec.getOtpOrResetTokenHash())) {
            throw new BusinessRuleException("INVALID_TOKEN", "Reset token is invalid or has expired.");
        }

        rec.setStatus(VerificationStatus.APPROVED);
        mongoTemplate.save(rec);
        user.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.ok("Password updated. Please sign in with your new password.", null));
    }

    @GetMapping("/users/me")
    public ResponseEntity<ApiResponse<User>> getMyProfile(@AuthenticationPrincipal UserPrincipal principal) {
        User user = userRepository.findById(principal.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        user.setPasswordHash(null);
        return ResponseEntity.ok(ApiResponse.ok("Profile fetched.", user));
    }

    @PatchMapping("/users/me/profile")
    public ResponseEntity<ApiResponse<User>> updateMyProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateProfileRequest req) {
        User user = userRepository.findById(principal.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        User.UserProfile profile = user.getProfile() != null ? user.getProfile() : new User.UserProfile();
        if (StringUtils.hasText(req.getFirstName())) profile.setFirstName(req.getFirstName());
        if (StringUtils.hasText(req.getLastName())) profile.setLastName(req.getLastName());
        if (StringUtils.hasText(req.getDisplayName())) profile.setDisplayName(req.getDisplayName());
        if (req.getAvatarUrl() != null) profile.setAvatarUrl(req.getAvatarUrl());
        if (req.getBio() != null) profile.setBio(req.getBio());
        if (req.getPreferredLanguage() != null) profile.setPreferredLanguage(req.getPreferredLanguage());

        if (req.getLatitude() != null && req.getLongitude() != null) {
            profile.setDefaultLocation(User.DefaultLocation.builder()
                    .addressLine(req.getAddressLine())
                    .city(req.getCity())
                    .district(req.getDistrict())
                    .coordinates(new GeoJsonPoint(req.getLongitude(), req.getLatitude()))
                    .build());
        }
        user.setProfile(profile);
        userRepository.save(user);
        user.setPasswordHash(null);
        return ResponseEntity.ok(ApiResponse.ok("Profile updated.", user));
    }

    @PatchMapping("/users/me/active-mode")
    public ResponseEntity<ApiResponse<Map<String, String>>> switchActiveMode(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SwitchActiveModeRequest req) {
        User user = userRepository.findById(principal.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        ActiveMode mode = ActiveMode.valueOf(req.getTargetMode().toUpperCase());
        if (mode == ActiveMode.PROVIDER && !"ACTIVE".equals(user.getProviderStatus())) {
            throw new BusinessRuleException("PROVIDER_NOT_ACTIVE",
                    "Complete provider onboarding and verification before switching to Provider mode.");
        }
        user.setActiveMode(mode);
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.ok("Switched active mode.", Map.of("activeMode", mode.name())));
    }

    @GetMapping("/users/{userId}/public-profile")
    public ResponseEntity<ApiResponse<PublicUserProfileResponse>> getPublicProfile(@PathVariable String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        User.TrustProfile tp = user.getTrustProfile() != null ? user.getTrustProfile() : new User.TrustProfile();
        return ResponseEntity.ok(ApiResponse.ok("Public profile fetched.", PublicUserProfileResponse.builder()
                .userId(user.getId())
                .displayName(user.getProfile() != null ? user.getProfile().getDisplayName() : "Rently User")
                .avatarUrl(user.getProfile() != null ? user.getProfile().getAvatarUrl() : null)
                .bio(user.getProfile() != null ? user.getProfile().getBio() : null)
                .city(user.getProfile() != null && user.getProfile().getDefaultLocation() != null
                        ? user.getProfile().getDefaultLocation().getCity() : null)
                .memberSince(user.getCreatedAt())
                .providerStatus(user.getProviderStatus())
                .emailVerified(Boolean.TRUE.equals(tp.getEmailVerified()))
                .phoneVerified(Boolean.TRUE.equals(tp.getPhoneVerified()))
                .identityVerified(Boolean.TRUE.equals(tp.getIdentityVerified()))
                .tradeLicenseVerified(Boolean.TRUE.equals(tp.getTradeLicenseVerified()))
                .trustScore(tp.getTrustScore())
                .completedBookingsCount(tp.getCompletedBookingsCount())
                .responseRate(tp.getResponseRate())
                .onTimeReturnRate(tp.getOnTimeReturnRate())
                .build()));
    }

    @PostMapping("/providers/onboard")
    public ResponseEntity<ApiResponse<Map<String, String>>> onboardAsProvider(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ProviderOnboardingRequest req) {
        Map<String, String> res = authAndAccountService.onboardProvider(principal.getUserId(), req);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Provider onboarding completed.", res));
    }

    @GetMapping("/providers/me/verification-status")
    public ResponseEntity<ApiResponse<List<VerificationRecord>>> getMyVerificationRecords(
            @AuthenticationPrincipal UserPrincipal principal) {
        Query q = new Query(Criteria.where("userId").is(principal.getUserId()))
                .with(Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(ApiResponse.ok("Verification records fetched.", mongoTemplate.find(q, VerificationRecord.class)));
    }

    @PatchMapping("/providers/me/verification/{recordId}/retry-field")
    public ResponseEntity<ApiResponse<VerificationRecord>> retryFailedKycField(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String recordId,
            @Valid @RequestBody RetryKycFieldRequest req) {
        VerificationRecord rec = mongoTemplate.findById(recordId, VerificationRecord.class);
        if (rec == null || !rec.getUserId().equals(principal.getUserId())) {
            throw new ResourceNotFoundException("Verification record not found.");
        }
        if (rec.getDocumentData() == null) rec.setDocumentData(new VerificationRecord.DocumentData());
        switch (req.getFieldName()) {
            case "frontImageUrl" -> rec.getDocumentData().setFrontImageUrl(req.getNewImageUrl());
            case "backImageUrl" -> rec.getDocumentData().setBackImageUrl(req.getNewImageUrl());
            case "selfieImageUrl" -> rec.getDocumentData().setSelfieImageUrl(req.getNewImageUrl());
            default -> throw new BusinessRuleException("INVALID_FIELD", "Unsupported document field.");
        }
        rec.getFailedFields().removeIf(f -> f.getField().equals(req.getFieldName()));
        rec.setStatus(VerificationStatus.PENDING);
        return ResponseEntity.ok(ApiResponse.ok("Updated KYC field and re-queued for verification.", mongoTemplate.save(rec)));
    }

    // --- Organization & Staff Endpoints (/org/manage) ---
    @PostMapping("/organizations")
    public ResponseEntity<ApiResponse<Organization>> createOrganization(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateOrganizationRequest req) {
        Organization org = Organization.builder()
                .ownerUserId(principal.getUserId())
                .name(req.getName())
                .slug(req.getName().toLowerCase().replaceAll("[^a-z0-9]+", "-") + "-" + (System.currentTimeMillis() % 10000))
                .businessRegistrationNumber(req.getBusinessRegistrationNumber())
                .taxIdentificationNumber(req.getTaxIdentificationNumber())
                .logoUrl(req.getLogoUrl())
                .bannerUrl(req.getBannerUrl())
                .branches(req.getBranches() != null ? req.getBranches() : new ArrayList<>())
                .status("ACTIVE")
                .build();
        org = mongoTemplate.save(org);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Organization created.", org));
    }

    @GetMapping("/organizations/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getOrganizationWithMembers(@PathVariable String id) {
        Organization org = mongoTemplate.findById(id, Organization.class);
        if (org == null) throw new ResourceNotFoundException("Organization not found.");
        List<OrganizationMember> members = mongoTemplate.find(
                new Query(Criteria.where("organizationId").is(id)), OrganizationMember.class);
        return ResponseEntity.ok(ApiResponse.ok("Organization fetched.", Map.of("organization", org, "members", members)));
    }

    @PostMapping("/organizations/{id}/members")
    public ResponseEntity<ApiResponse<OrganizationMember>> inviteOrgMember(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody InviteOrgMemberRequest req) {
        Organization org = mongoTemplate.findById(id, Organization.class);
        if (org == null || !org.getOwnerUserId().equals(principal.getUserId())) {
            throw new BusinessRuleException("FORBIDDEN", "Only the organization owner can invite staff.");
        }
        OrganizationMember member = OrganizationMember.builder()
                .organizationId(id)
                .userId(req.getUserId())
                .role(req.getRole())
                .permissions(req.getPermissions())
                .assignedBranchIds(req.getAssignedBranchIds())
                .status("ACTIVE")
                .invitedByUserId(principal.getUserId())
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Staff member added.", mongoTemplate.save(member)));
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
