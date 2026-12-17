package com.rently.rently_backend.service;

import com.rently.rently_backend.dto.MarketplaceDtos.*;
import com.rently.rently_backend.exception.BusinessRuleException;
import com.rently.rently_backend.exception.ResourceNotFoundException;
import com.rently.rently_backend.model.User;
import com.rently.rently_backend.model.UserSession;
import com.rently.rently_backend.model.VerificationRecord;
import com.rently.rently_backend.model.enums.*;
import com.rently.rently_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.security.crypto.password.PasswordEncoder;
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
public class AuthAndAccountService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final MongoTemplate mongoTemplate;
    private final NotificationService notificationService;

    @Transactional
    public Map<String, String> registerUser(RegisterRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.getEmail())) {
            throw new BusinessRuleException("EMAIL_TAKEN", "An account with this email already exists.");
        }
        if (StringUtils.hasText(req.getPhone()) && userRepository.existsByPhone(req.getPhone())) {
            throw new BusinessRuleException("PHONE_TAKEN", "An account with this phone number already exists.");
        }

        User user = User.builder()
                .email(req.getEmail().toLowerCase().trim())
                .phone(req.getPhone())
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .roles(new HashSet<>(Set.of(Role.CUSTOMER)))
                .activeMode(ActiveMode.CUSTOMER)
                .status(UserStatus.PENDING_VERIFICATION)
                .providerStatus("NONE")
                .profile(User.UserProfile.builder()
                        .firstName(req.getFirstName().trim())
                        .lastName(req.getLastName().trim())
                        .displayName(req.getFirstName().trim() + " " + req.getLastName().trim())
                        .build())
                .build();
        user = userRepository.save(user);

        // Simulated 6-digit OTP "123456" for portfolio testing
        VerificationRecord otpRecord = VerificationRecord.builder()
                .userId(user.getId())
                .verificationType("PHONE_OTP".equalsIgnoreCase(req.getVerificationChannel())
                        ? VerificationType.PHONE_OTP : VerificationType.EMAIL_OTP)
                .status(VerificationStatus.PENDING)
                .otpOrResetTokenHash(passwordEncoder.encode("123456"))
                .tokenExpiresAt(Instant.now().plus(Duration.ofMinutes(15)))
                .build();
        mongoTemplate.save(otpRecord);

        return Map.of("userId", user.getId(), "status", user.getStatus().name());
    }

    @Transactional
    public void verifyContactOtp(VerifyContactOtpRequest req) {
        User user = findUserByEmailOrPhone(req.getEmailOrPhone());
        Query q = new Query(Criteria.where("userId").is(user.getId())
                .and("verificationType").in(VerificationType.EMAIL_OTP, VerificationType.PHONE_OTP)
                .and("status").is(VerificationStatus.PENDING));
        VerificationRecord rec = mongoTemplate.findOne(q, VerificationRecord.class);

        if (rec == null || rec.getTokenExpiresAt().isBefore(Instant.now())
                || !passwordEncoder.matches(req.getOtpCode(), rec.getOtpOrResetTokenHash())) {
            throw new BusinessRuleException("INVALID_OTP", "Verification code is invalid or expired.");
        }

        rec.setStatus(VerificationStatus.APPROVED);
        rec.setReviewedAt(Instant.now());
        mongoTemplate.save(rec);

        user.setStatus(UserStatus.ACTIVE);
        if (rec.getVerificationType() == VerificationType.PHONE_OTP) {
            user.getTrustProfile().setPhoneVerified(true);
        } else {
            user.getTrustProfile().setEmailVerified(true);
        }
        user.getTrustProfile().setKycTier(KycTier.TIER_1_PHONE_EMAIL);
        userRepository.save(user);
    }

    @Transactional
    public AuthTokenResponse login(LoginRequest req, String accessToken, String ipAddress, String userAgent) {
        User user = findUserByEmailOrPhone(req.getEmailOrPhone());

        if (user.getStatus() == UserStatus.SUSPENDED || user.getStatus() == UserStatus.SOFT_DELETED) {
            throw new BusinessRuleException("ACCOUNT_SUSPENDED", "Your account is currently suspended.");
        }
        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            throw new BusinessRuleException("INVALID_CREDENTIALS", "Invalid email/phone or password.");
        }

        String rawRefreshToken = UUID.randomUUID().toString() + "-" + UUID.randomUUID();
        UserSession session = UserSession.builder()
                .userId(user.getId())
                .refreshTokenHash(sha256(rawRefreshToken))
                .deviceInfo(UserSession.DeviceInfo.builder()
                        .deviceId(req.getDeviceId() != null ? req.getDeviceId() : "WEB-CLIENT")
                        .platform(req.getPlatform() != null ? req.getPlatform() : "WEB")
                        .ipAddress(ipAddress)
                        .userAgent(userAgent)
                        .build())
                .isRevoked(false)
                .lastActiveAt(Instant.now())
                .expiresAt(Instant.now().plus(Duration.ofDays(7)))
                .build();
        mongoTemplate.save(session);

        return AuthTokenResponse.builder()
                .accessToken(accessToken)
                .refreshToken(rawRefreshToken)
                .expiresInSeconds(3600)
                .userId(user.getId())
                .displayName(user.getProfile() != null ? user.getProfile().getDisplayName() : user.getEmail())
                .roles(user.getRoles())
                .activeMode(user.getActiveMode().name())
                .providerStatus(user.getProviderStatus())
                .build();
    }

    @Transactional
    public void logout(String userId, String rawRefreshToken) {
        Query q = new Query(Criteria.where("userId").is(userId));
        if (StringUtils.hasText(rawRefreshToken)) {
            q.addCriteria(Criteria.where("refreshTokenHash").is(sha256(rawRefreshToken)));
        }
        List<UserSession> sessions = mongoTemplate.find(q, UserSession.class);
        for (UserSession s : sessions) {
            s.setIsRevoked(true);
            s.setRevokedReason("USER_LOGOUT");
            mongoTemplate.save(s);
        }
    }

    @Transactional
    public Map<String, String> onboardProvider(String userId, ProviderOnboardingRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new BusinessRuleException("CONTACT_UNVERIFIED", "Please verify your email or phone before provider onboarding.");
        }

        user.getRoles().add(req.getRequestedProviderRole());
        user.setProviderTermsAcceptedAt(Instant.now());
        // In portfolio mode, set ACTIVE immediately while recording the KYC verification record
        user.setProviderStatus("ACTIVE");
        user.setActiveMode(ActiveMode.PROVIDER);
        user.getTrustProfile().setIdentityVerified(true);
        user.getTrustProfile().setKycTier(KycTier.TIER_2_NIC_SELFIE);

        String maskedAcc = req.getAccountNumber().length() > 4
                ? "****" + req.getAccountNumber().substring(req.getAccountNumber().length() - 4)
                : "****";
        user.setPayoutSettings(User.PayoutSettings.builder()
                .bankName(req.getBankName())
                .branchCode(req.getBranchCode())
                .accountHolderName(req.getAccountHolderName())
                .accountNumberMasked(maskedAcc)
                .autoPayoutSchedule("DAILY")
                .build());
        userRepository.save(user);

        String maskedDoc = req.getDocumentNumber().length() > 4
                ? "*****" + req.getDocumentNumber().substring(req.getDocumentNumber().length() - 4)
                : "*****";

        VerificationRecord kyc = VerificationRecord.builder()
                .userId(user.getId())
                .verificationType(VerificationType.valueOf(req.getVerificationType()))
                .status(VerificationStatus.APPROVED)
                .documentData(VerificationRecord.DocumentData.builder()
                        .documentNumberHash(passwordEncoder.encode(req.getDocumentNumber()))
                        .documentNumberMasked(maskedDoc)
                        .frontImageUrl(req.getFrontImageUrl())
                        .backImageUrl(req.getBackImageUrl())
                        .selfieImageUrl(req.getSelfieImageUrl())
                        .build())
                .reviewedAt(Instant.now())
                .build();
        mongoTemplate.save(kyc);

        notificationService.notifyUser(
                user.getId(),
                "PROVIDER_ONBOARDED",
                "Provider Account Activated",
                "Your provider profile is now active. You can publish item rentals and service listings.",
                "/dashboard/provider");

        return Map.of("providerStatus", user.getProviderStatus(), "kycRecordId", kyc.getId());
    }

    private User findUserByEmailOrPhone(String emailOrPhone) {
        return userRepository.findByEmailIgnoreCase(emailOrPhone)
                .or(() -> userRepository.findByPhone(emailOrPhone))
                .orElseThrow(() -> new ResourceNotFoundException("Account not found."));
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

