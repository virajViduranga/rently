package com.rently.rently_backend.security;

import com.rently.rently_backend.model.User;
import com.rently.rently_backend.model.enums.Role;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Arrays;
import java.util.Base64;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Lightweight, zero-external-dependency HMAC-SHA256 JWT Service for the portfolio project.
 * Works out-of-the-box with standard JDK crypto without needing extra Maven JWT jars.
 */
@Component
public class JwtTokenProvider {

    @Value("${app.jwt.secret:404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970}")
    private String jwtSecret;

    @Value("${app.jwt.access-expiration-ms:3600000}")
    private long accessExpirationMs;

    public String generateAccessToken(User user) {
        long nowMillis = System.currentTimeMillis();
        long expMillis = nowMillis + accessExpirationMs;
        String rolesCsv = user.getRoles().stream().map(Enum::name).collect(Collectors.joining(","));
        String headerJson = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";
        String payloadJson = String.format(
                "{\"sub\":\"%s\",\"email\":\"%s\",\"roles\":\"%s\",\"mode\":\"%s\",\"iat\":%d,\"exp\":%d}",
                user.getId(), user.getEmail(), rolesCsv,
                user.getActiveMode() != null ? user.getActiveMode().name() : "CUSTOMER",
                nowMillis / 1000, expMillis / 1000
        );
        String encodedHeader = base64UrlEncode(headerJson.getBytes(StandardCharsets.UTF_8));
        String encodedPayload = base64UrlEncode(payloadJson.getBytes(StandardCharsets.UTF_8));
        String signature = signHmacSha256(encodedHeader + "." + encodedPayload);
        return encodedHeader + "." + encodedPayload + "." + signature;
    }

    public Optional<UserPrincipal> validateAndParseToken(String token) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 3) return Optional.empty();
            String expectedSig = signHmacSha256(parts[0] + "." + parts[1]);
            if (!expectedSig.equals(parts[2])) return Optional.empty();

            String payload = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
            long exp = Long.parseLong(extractJsonValue(payload, "exp"));
            if (Instant.now().getEpochSecond() > exp) return Optional.empty();

            String userId = extractJsonValue(payload, "sub");
            String email = extractJsonValue(payload, "email");
            String rolesStr = extractJsonValue(payload, "roles");
            String mode = extractJsonValue(payload, "mode");

            Set<Role> roles = Arrays.stream(rolesStr.split(","))
                    .filter(StringUtils::hasText)
                    .map(Role::valueOf)
                    .collect(Collectors.toSet());

            return Optional.of(new UserPrincipal(userId, email, roles, mode));
        } catch (Exception e) {
            return Optional.empty();
        }
    }

    private String signHmacSha256(String data) {
        try {
            Mac hmac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKey = new SecretKeySpec(jwtSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            hmac.init(secretKey);
            return base64UrlEncode(hmac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException("Failed to sign JWT", e);
        }
    }

    private String base64UrlEncode(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String extractJsonValue(String json, String key) {
        String search = "\"" + key + "\":";
        int start = json.indexOf(search);
        if (start == -1) return "";
        start += search.length();
        if (json.charAt(start) == '"') {
            start++;
            int end = json.indexOf('"', start);
            return json.substring(start, end);
        } else {
            int end = json.indexOf(',', start);
            if (end == -1) end = json.indexOf('}', start);
            return json.substring(start, end).trim();
        }
    }
}

