package com.aegis.banking.dto;

import com.aegis.banking.entity.AccountType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateAccountRequest(
    @NotBlank @Size(max = 100) String accountName,
    @NotNull AccountType accountType,
    @NotBlank @Pattern(regexp = "^\\d{14}$", message = "account number must be 14 digits") String accountNumber,
    @NotBlank String confirmAccountNumber,
    @NotBlank @Pattern(regexp = "^\\d{4,6}$", message = "PIN must be 4 to 6 digits") String transactionPin,
    @NotBlank String confirmTransactionPin
) {
}
