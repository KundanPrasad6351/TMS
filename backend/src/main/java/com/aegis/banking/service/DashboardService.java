package com.aegis.banking.service;

import com.aegis.banking.dto.DashboardSummaryResponse;
import com.aegis.banking.entity.AccountStatus;
import com.aegis.banking.entity.TransactionType;
import com.aegis.banking.repository.AccountRepository;
import com.aegis.banking.repository.TransactionRepository;
import com.aegis.banking.util.BankingMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    @Transactional(readOnly = true)
    public DashboardSummaryResponse summary(Authentication authentication) {
        var accounts = accountRepository.findByUserUsername(authentication.getName(), PageRequest.of(0, 20)).getContent();
        BigDecimal totalBalance = accounts.stream()
            .map(account -> account.getBalance() == null ? BigDecimal.ZERO : account.getBalance())
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        long activeAccounts = accounts.stream().filter(account -> account.getStatus() == AccountStatus.ACTIVE).count();
        Instant now = Instant.now();
        Instant monthStart = now.minus(30, ChronoUnit.DAYS);
        BigDecimal monthlySpending = accounts.stream()
            .map(account -> transactionRepository.sumOutgoingByAccountAndTypeBetween(
                account.getAccountNumber(), TransactionType.TRANSFER, monthStart, now))
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new DashboardSummaryResponse(
            totalBalance,
            accounts.size(),
            activeAccounts,
            monthlySpending,
            accounts.stream().map(BankingMapper::toAccountResponse).toList(),
            transactionRepository.findRecentForUser(authentication.getName(), PageRequest.of(0, 8))
                .stream()
                .map(BankingMapper::toTransactionResponse)
                .toList()
        );
    }
}
