package com.aegis.banking.dto;

import jakarta.validation.constraints.NotBlank;

public record PinVerificationRequest(@NotBlank String transactionPin) {
}
