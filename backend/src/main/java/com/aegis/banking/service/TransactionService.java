package com.aegis.banking.service;

import com.aegis.banking.dto.MoneyRequest;
import com.aegis.banking.dto.ReceiptResponse;
import com.aegis.banking.dto.TransactionResponse;
import com.aegis.banking.dto.TransferRequest;
import com.aegis.banking.entity.*;
import com.aegis.banking.exception.BankingException;
import com.aegis.banking.exception.ForbiddenOperationException;
import com.aegis.banking.exception.InsufficientFundsException;
import com.aegis.banking.exception.ResourceNotFoundException;
import com.aegis.banking.repository.AccountRepository;
import com.aegis.banking.repository.TransactionRepository;
import com.aegis.banking.util.BankingMapper;
import jakarta.persistence.OptimisticLockException;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Retryable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TransactionService {
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final AuditService auditService;
    private final EmailService emailService;
    private final TransactionFailureRecorder failureRecorder;
    private final AccountService accountService;

    @Retryable(
        retryFor = {ObjectOptimisticLockingFailureException.class, OptimisticLockingFailureException.class, OptimisticLockException.class},
        maxAttempts = 3,
        backoff = @Backoff(delay = 100, multiplier = 2)
    )
    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public TransactionResponse deposit(String accountNumber, MoneyRequest request, Authentication authentication) {
        Account account = activeAccount(accountNumber);
        assertOwnerOrAdmin(account, authentication);
        accountService.verifyPin(account, request.transactionPin());
        account.setBalance(account.getBalance().add(request.amount()));
        Transaction tx = transaction(TransactionType.DEPOSIT, request.amount(), null, account, request.description());
        transactionRepository.save(tx);
        auditService.record("DEPOSIT", "Transaction", tx.getReference(), "{\"account\":\"" + accountNumber + "\"}");
        emailService.sendTransactionAlert(account.getUser().getEmail(), "Deposit successful", "Reference " + tx.getReference());
        return BankingMapper.toTransactionResponse(tx);
    }

    @Retryable(
        retryFor = {ObjectOptimisticLockingFailureException.class, OptimisticLockingFailureException.class, OptimisticLockException.class},
        maxAttempts = 3,
        backoff = @Backoff(delay = 100, multiplier = 2)
    )
    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public TransactionResponse withdraw(String accountNumber, MoneyRequest request, Authentication authentication) {
        Account account = activeAccount(accountNumber);
        assertOwnerOrAdmin(account, authentication);
        accountService.verifyPin(account, request.transactionPin());
        ensureFunds(account, request.amount(), TransactionType.WITHDRAWAL, accountNumber, null, request.description());
        account.setBalance(account.getBalance().subtract(request.amount()));
        Transaction tx = transaction(TransactionType.WITHDRAWAL, request.amount(), account, null, request.description());
        transactionRepository.save(tx);
        auditService.record("WITHDRAWAL", "Transaction", tx.getReference(), "{\"account\":\"" + accountNumber + "\"}");
        emailService.sendTransactionAlert(account.getUser().getEmail(), "Withdrawal successful", "Reference " + tx.getReference());
        return BankingMapper.toTransactionResponse(tx);
    }

    @Retryable(
        retryFor = {ObjectOptimisticLockingFailureException.class, OptimisticLockingFailureException.class, OptimisticLockException.class},
        maxAttempts = 3,
        backoff = @Backoff(delay = 100, multiplier = 2)
    )
    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public TransactionResponse transfer(TransferRequest request, Authentication authentication) {
        if (request.sourceAccountNumber().equals(request.destinationAccountNumber())) {
            failureRecorder.record(
                TransactionType.TRANSFER,
                request.amount(),
                request.sourceAccountNumber(),
                request.destinationAccountNumber(),
                request.description(),
                "Source and destination accounts must be different");
            throw new BankingException("Source and destination accounts must be different", HttpStatus.BAD_REQUEST);
        }
        Account source = activeAccount(request.sourceAccountNumber());
        Account destination = activeAccount(request.destinationAccountNumber());
        assertOwnerOrAdmin(source, authentication);
        accountService.verifyPin(source, request.transactionPin());
        ensureFunds(source, request.amount(), TransactionType.TRANSFER, source.getAccountNumber(), destination.getAccountNumber(), request.description());
        ensureDailyTransferLimit(source, request.amount(), destination.getAccountNumber(), request.description());
        source.setBalance(source.getBalance().subtract(request.amount()));
        destination.setBalance(destination.getBalance().add(request.amount()));
        Transaction tx = transaction(TransactionType.TRANSFER, request.amount(), source, destination, request.description());
        transactionRepository.save(tx);
        auditService.record("TRANSFER", "Transaction", tx.getReference(), "{\"from\":\"" + source.getAccountNumber() + "\",\"to\":\"" + destination.getAccountNumber() + "\"}");
        emailService.sendTransactionAlert(source.getUser().getEmail(), "Transfer successful", "Reference " + tx.getReference());
        return BankingMapper.toTransactionResponse(tx);
    }

    @Transactional(readOnly = true)
    public Page<TransactionResponse> statement(String accountNumber, Authentication authentication, Pageable pageable) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
            .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        assertOwnerOrAdmin(account, authentication);
        return transactionRepository.findStatement(accountNumber, pageable).map(BankingMapper::toTransactionResponse);
    }

    @Transactional(readOnly = true)
    public ReceiptResponse receipt(Long transactionId, Authentication authentication) {
        Transaction tx = transactionRepository.findById(transactionId)
            .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        Account account = tx.getSourceAccount() == null ? tx.getDestinationAccount() : tx.getSourceAccount();
        assertOwnerOrAdmin(account, authentication);
        String receipt = """
            AEGIS BANK TRANSACTION RECEIPT
            Reference: %s
            Type: %s
            Amount: %s %s
            Status: %s
            Date: %s
            """.formatted(tx.getReference(), tx.getTransactionType(), tx.getCurrency(), tx.getAmount(), tx.getStatus(), tx.getCreatedAt());
        return new ReceiptResponse(tx.getReference(), "text/plain", receipt);
    }

    private Account activeAccount(String accountNumber) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
            .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + accountNumber));
        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new BankingException("Account is not active", HttpStatus.CONFLICT);
        }
        return account;
    }

    private void ensureFunds(Account account, BigDecimal amount, TransactionType type, String sourceAccountNumber, String destinationAccountNumber, String description) {
        if (account.getBalance().compareTo(amount) < 0) {
            failureRecorder.record(type, amount, sourceAccountNumber, destinationAccountNumber, description, "Insufficient funds");
            throw new InsufficientFundsException();
        }
    }

    private void ensureDailyTransferLimit(Account source, BigDecimal amount, String destinationAccountNumber, String description) {
        Instant now = Instant.now();
        BigDecimal usedToday = transactionRepository.sumOutgoingByAccountAndTypeBetween(
            source.getAccountNumber(),
            TransactionType.TRANSFER,
            now.minusSeconds(86_400),
            now
        );
        if (usedToday.add(amount).compareTo(source.getDailyTransferLimit()) > 0) {
            failureRecorder.record(
                TransactionType.TRANSFER,
                amount,
                source.getAccountNumber(),
                destinationAccountNumber,
                description,
                "Daily transfer limit exceeded");
            throw new BankingException("Daily transfer limit exceeded", HttpStatus.UNPROCESSABLE_ENTITY);
        }
    }

    private void assertOwnerOrAdmin(Account account, Authentication authentication) {
        boolean admin = authentication.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (!admin && !account.getUser().getUsername().equals(authentication.getName())) {
            throw new ForbiddenOperationException("You do not have access to this account");
        }
    }

    private Transaction transaction(TransactionType type, BigDecimal amount, Account source, Account destination, String description) {
        Transaction tx = new Transaction();
        tx.setReference("TXN-" + Instant.now().toEpochMilli() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        tx.setTransactionType(type);
        tx.setStatus(TransactionStatus.SUCCESS);
        tx.setAmount(amount);
        tx.setSourceAccount(source);
        tx.setDestinationAccount(destination);
        tx.setDescription(description);
        return tx;
    }
}
