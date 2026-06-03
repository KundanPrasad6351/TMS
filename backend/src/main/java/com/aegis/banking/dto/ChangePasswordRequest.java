package com.aegis.banking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChangePasswordRequest(
    @NotBlank String currentPassword,
    @NotBlank @Size(min = 8, max = 80) String newPassword,
    @NotBlank @Size(min = 8, max = 80) String confirmPassword
) {
}
