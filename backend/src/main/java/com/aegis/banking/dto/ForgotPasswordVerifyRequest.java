package com.aegis.banking.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ForgotPasswordVerifyRequest(
    @Email @NotBlank String email,
    @NotBlank String phone
) {
}
