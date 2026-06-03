package com.aegis.banking.dto;

import com.aegis.banking.entity.AccountStatus;
import com.aegis.banking.entity.AccountType;

import java.math.BigDecimal;

public record AccountResponse(
    Long id,
    String accountNumber,
    String accountName,
    AccountType accountType,
    AccountStatus status,
    BigDecimal balance,
    BigDecimal dailyTransferLimit
) {
}
