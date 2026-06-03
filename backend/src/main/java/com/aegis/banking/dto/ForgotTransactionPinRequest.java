package com.aegis.banking.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ForgotTransactionPinRequest(
    @Email @NotBlank String email,
    @NotBlank String phone,
    @NotBlank String accountNumber,
    @NotBlank @Pattern(regexp = "^\\d{4}$", message = "PIN must be exactly 4 digits") String newPin,
    @NotBlank String confirmPin
) {
}
