package com.aegis.banking.dto;

import java.util.Set;

public record UserResponse(
    Long id,
    String username,
    String fullName,
    String dateOfBirth,
    String gender,
    String email,
    String phone,
    boolean enabled,
    boolean locked,
    Set<String> roles
) {
}
