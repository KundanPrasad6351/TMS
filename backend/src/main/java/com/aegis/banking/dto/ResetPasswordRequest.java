package com.aegis.banking.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResetPasswordRequest(
    @Email @NotBlank String email,
    @NotBlank String phone,
    @NotBlank @Size(min = 8, max = 80) String newPassword,
    @NotBlank @Size(min = 8, max = 80) String confirmPassword
) {
}
