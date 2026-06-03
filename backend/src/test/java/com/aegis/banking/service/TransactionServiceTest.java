package com.aegis.banking.service;

import com.aegis.banking.dto.MoneyRequest;
import com.aegis.banking.dto.TransferRequest;
import com.aegis.banking.entity.*;
import com.aegis.banking.exception.InsufficientFundsException;
import com.aegis.banking.repository.AccountRepository;
import com.aegis.banking.repository.TransactionRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.TestingAuthenticationToken;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TransactionServiceTest {
    @Mock AccountRepository accountRepository;
    @Mock TransactionRepository transactionRepository;
    @Mock AuditService auditService;
    @Mock EmailService emailService;
    @Mock TransactionFailureRecorder failureRecorder;
    @Mock AccountService accountService;
    @InjectMocks TransactionService transactionService;

    @Test
    void transferDebitsSourceAndCreditsDestinationAtomically() {
        Account source = account("A1", "customer", "1000.00");
        Account destination = account("A2", "other", "100.00");
        when(accountRepository.findByAccountNumber("A1")).thenReturn(Optional.of(source));
        when(accountRepository.findByAccountNumber("A2")).thenReturn(Optional.of(destination));
        when(transactionRepository.sumOutgoingByAccountAndTypeBetween(eq("A1"), eq(TransactionType.TRANSFER), any(), any()))
            .thenReturn(BigDecimal.ZERO);
        when(transactionRepository.save(any(Transaction.class))).thenAnswer(invocation -> invocation.getArgument(0));

        transactionService.transfer(new TransferRequest("A1", "A2", new BigDecimal("250.00"), "Rent", "1234"),
            new TestingAuthenticationToken("customer", "n/a", "ROLE_CUSTOMER"));

        assertThat(source.getBalance()).isEqualByComparingTo("750.00");
        assertThat(destination.getBalance()).isEqualByComparingTo("350.00");
        ArgumentCaptor<Transaction> tx = ArgumentCaptor.forClass(Transaction.class);
        verify(transactionRepository).save(tx.capture());
        assertThat(tx.getValue().getTransactionType()).isEqualTo(TransactionType.TRANSFER);
    }

    @Test
    void withdrawalRejectsInsufficientFunds() {
        Account source = account("A1", "customer", "20.00");
        when(accountRepository.findByAccountNumber("A1")).thenReturn(Optional.of(source));

        assertThatThrownBy(() -> transactionService.withdraw("A1", new MoneyRequest(new BigDecimal("25.00"), "ATM", "1234"),
            new TestingAuthenticationToken("customer", "n/a", "ROLE_CUSTOMER")))
            .isInstanceOf(InsufficientFundsException.class);

        verify(transactionRepository, never()).save(any());
        assertThat(source.getBalance()).isEqualByComparingTo("20.00");
        verify(failureRecorder).record(eq(TransactionType.WITHDRAWAL), eq(new BigDecimal("25.00")), eq("A1"), isNull(), eq("ATM"), eq("Insufficient funds"));
    }

    private Account account(String number, String username, String balance) {
        User user = new User();
        user.setUsername(username);
        Account account = new Account();
        account.setAccountNumber(number);
        account.setStatus(AccountStatus.ACTIVE);
        account.setBalance(new BigDecimal(balance));
        account.setUser(user);
        return account;
    }
}
