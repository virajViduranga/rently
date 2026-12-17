package com.rently.rently_backend.service;

import com.rently.rently_backend.model.Notification;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final MongoTemplate mongoTemplate;

    public void notifyUser(String userId, String eventType, String title, String body, String deepLinkUrl) {
        if (!StringUtils.hasText(userId)) return;
        Notification notification = Notification.builder()
                .userId(userId)
                .eventType(eventType)
                .title(title)
                .body(body)
                .deepLinkUrl(deepLinkUrl)
                .channelsSent(List.of("IN_APP", "FCM_PUSH"))
                .isRead(false)
                .expiresAt(Instant.now().plus(Duration.ofDays(90)))
                .build();
        mongoTemplate.save(notification);
    }

    public List<Notification> getUserNotifications(String userId, int page, int size) {
        int safeSize = Math.min(Math.max(size, 1), 50);
        Query q = new Query(Criteria.where("userId").is(userId))
                .with(PageRequest.of(page, safeSize, Sort.by(Sort.Direction.DESC, "createdAt")));
        return mongoTemplate.find(q, Notification.class);
    }

    public void markAsRead(String userId, String notificationId) {
        Notification n = mongoTemplate.findById(notificationId, Notification.class);
        if (n != null && userId.equals(n.getUserId())) {
            n.setIsRead(true);
            n.setReadAt(Instant.now());
            mongoTemplate.save(n);
        }
    }

    public void markAllAsRead(String userId) {
        Query q = new Query(Criteria.where("userId").is(userId).and("isRead").is(false));
        List<Notification> unread = mongoTemplate.find(q, Notification.class);
        Instant now = Instant.now();
        unread.forEach(n -> {
            n.setIsRead(true);
            n.setReadAt(now);
            mongoTemplate.save(n);
        });
    }
}

