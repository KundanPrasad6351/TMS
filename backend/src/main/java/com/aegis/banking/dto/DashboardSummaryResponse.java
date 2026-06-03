package com.aegis.banking.dto;

import java.math.BigDecimal;
import java.util.List;

public record DashboardSummaryResponse(
    BigDecimal totalBalance,
    long totalAccounts,
    long activeAccounts,
    BigDecimal monthlySpending,
    List<AccountResponse> accounts,
    List<TransactionResponse> recentTransactions
) {
}
