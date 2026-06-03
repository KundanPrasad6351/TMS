package com.aegis.banking.util;

import com.aegis.banking.dto.AccountResponse;
import com.aegis.banking.dto.TransactionResponse;
import com.aegis.banking.dto.UserResponse;
import com.aegis.banking.entity.Account;
import com.aegis.banking.entity.Transaction;
import com.aegis.banking.entity.User;

import java.util.stream.Collectors;

public final class BankingMapper {
    private BankingMapper() {
    }

    public static AccountResponse toAccountResponse(Account account) {
        return new AccountResponse(
            account.getId(),
            account.getAccountNumber(),
            account.getAccountName(),
            account.getAccountType(),
            account.getStatus(),
            account.getBalance(),
            account.getDailyTransferLimit());
    }

    public static TransactionResponse toTransactionResponse(Transaction tx) {
        return new TransactionResponse(
            tx.getId(),
            tx.getReference(),
            tx.getTransactionType(),
            tx.getStatus(),
            tx.getAmount(),
            tx.getCurrency(),
            tx.getSourceAccount() == null ? null : tx.getSourceAccount().getAccountNumber(),
            tx.getDestinationAccount() == null ? null : tx.getDestinationAccount().getAccountNumber(),
            tx.getDescription(),
            tx.getCreatedAt());
    }

    public static UserResponse toUserResponse(User user) {
        return new UserResponse(
            user.getId(),
            user.getUsername(),
            user.getFullName(),
            user.getDateOfBirth() == null ? null : user.getDateOfBirth().toString(),
            user.getGender() == null ? null : user.getGender().name(),
            user.getEmail(),
            user.getPhone(),
            user.isEnabled(),
            user.isLocked(),
            user.getRoles().stream().map(role -> role.getName().name()).collect(Collectors.toSet()));
    }
}
