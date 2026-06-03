package com.aegis.banking.dto;

import com.aegis.banking.entity.TransactionStatus;
import com.aegis.banking.entity.TransactionType;

import java.math.BigDecimal;
import java.time.Instant;

public record TransactionResponse(
    Long id,
    String reference,
    TransactionType transactionType,
    TransactionStatus status,
    BigDecimal amount,
    String currency,
    String sourceAccountNumber,
    String destinationAccountNumber,
    String description,
    Instant createdAt
) {
}
