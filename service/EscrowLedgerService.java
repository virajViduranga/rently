package com.rently.rently_backend.service;

import com.rently.rently_backend.model.EscrowLedger;
import lombok.RequiredArgsConstructor;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class EscrowLedgerService {

    private final MongoTemplate mongoTemplate;

    public void recordEntry(
            String bookingId,
            String paymentId,
            String refundId,
            String payoutId,
            String disputeId,
            String entryType,
            String debitAccount,
            String creditAccount,
            Double amount,
            String currency,
            String actorUserId) {

        if (amount == null || amount <= 0.0) return;

        EscrowLedger entry = EscrowLedger.builder()
                .bookingId(bookingId)
                .paymentId(paymentId)
                .refundId(refundId)
                .payoutId(payoutId)
                .disputeId(disputeId)
                .entryType(entryType)
                .debitAccount(debitAccount)
                .creditAccount(creditAccount)
                .amount(Math.round(amount * 100.0) / 100.0)
                .currency(StringUtils.hasText(currency) ? currency : "LKR")
                .createdByUserId(actorUserId)
                .build();
        mongoTemplate.save(entry);
    }
}

