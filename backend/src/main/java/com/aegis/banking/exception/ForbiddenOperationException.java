package com.aegis.banking.exception;

import org.springframework.http.HttpStatus;

public class ForbiddenOperationException extends BankingException {
    public ForbiddenOperationException(String message) {
        super(message, HttpStatus.FORBIDDEN);
    }
}
