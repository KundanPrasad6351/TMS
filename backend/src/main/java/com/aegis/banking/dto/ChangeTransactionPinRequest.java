package com.aegis.banking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ChangeTransactionPinRequest(
    @NotBlank String accountNumber,
    @NotBlank String oldPin,
    @NotBlank @Pattern(regexp = "^\\d{4}$", message = "PIN must be exactly 4 digits") String newPin,
    @NotBlank String confirmNewPin
) {
}
