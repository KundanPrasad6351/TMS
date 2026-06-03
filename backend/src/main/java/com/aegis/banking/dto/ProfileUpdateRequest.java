package com.aegis.banking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ProfileUpdateRequest(
    @NotBlank @Size(max = 120) String fullName,
    @Pattern(regexp = "^[+0-9 -]{8,30}$", message = "phone must contain only digits, spaces, plus or hyphen")
    String phone
) {
}
