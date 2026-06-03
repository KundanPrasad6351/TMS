package com.aegis.banking.exception;

import org.springframework.http.HttpStatus;

public class InsufficientFundsException extends BankingException {
    public InsufficientFundsException() {
        super("Insufficient funds for this transaction", HttpStatus.UNPROCESSABLE_ENTITY);
    }
}
