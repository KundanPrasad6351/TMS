package com.aegis.banking.dto;

import java.util.Set;

public record AuthResponse(
    String accessToken,
    String refreshToken,
    String tokenType,
    Long userId,
    String fullName,
    String email,
    Set<String> roles
) {
}
