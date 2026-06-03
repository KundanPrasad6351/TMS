package com.aegis.banking.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import com.aegis.banking.entity.Gender;

import java.time.LocalDate;

public record RegisterRequest(
    @NotBlank @Size(min = 3, max = 80) String username,
    @NotBlank @Size(max = 120) String fullName,
    @NotNull LocalDate dateOfBirth,
    @NotNull Gender gender,
    @Email @NotBlank @Size(max = 160) String email,
    @NotBlank @Size(min = 8, max = 80) String password,
    @NotBlank @Size(min = 8, max = 80) String confirmPassword,
    @Pattern(regexp = "^[+0-9 -]{8,30}$", message = "phone must contain only digits, spaces, plus or hyphen")
    @NotBlank
    String phone
) {
}
