package com.aegis.banking.service;

import com.aegis.banking.entity.*;
import com.aegis.banking.repository.AccountRepository;
import com.aegis.banking.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TransactionFailureRecorder {
    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(
        TransactionType type,
        BigDecimal amount,
        String sourceAccountNumber,
        String destinationAccountNumber,
        String description,
        String reason
    ) {
        Transaction tx = new Transaction();
        tx.setReference("FAIL-" + Instant.now().toEpochMilli() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        tx.setTransactionType(type);
        tx.setStatus(TransactionStatus.FAILED);
        tx.setAmount(amount);
        tx.setDescription(description);
        tx.setFailureReason(reason);
        if (sourceAccountNumber != null) {
            accountRepository.findByAccountNumber(sourceAccountNumber).ifPresent(tx::setSourceAccount);
        }
        if (destinationAccountNumber != null) {
            accountRepository.findByAccountNumber(destinationAccountNumber).ifPresent(tx::setDestinationAccount);
        }
        transactionRepository.save(tx);
    }
}
