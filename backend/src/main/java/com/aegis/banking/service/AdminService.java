package com.aegis.banking.service;

import com.aegis.banking.dto.AccountResponse;
import com.aegis.banking.dto.TransactionResponse;
import com.aegis.banking.repository.AccountRepository;
import com.aegis.banking.repository.TransactionRepository;
import com.aegis.banking.util.BankingMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminService {
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public Page<AccountResponse> accounts(Pageable pageable) {
        return accountRepository.findAll(pageable).map(BankingMapper::toAccountResponse);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public Page<TransactionResponse> transactions(Pageable pageable) {
        return transactionRepository.findAll(pageable).map(BankingMapper::toTransactionResponse);
    }
}
