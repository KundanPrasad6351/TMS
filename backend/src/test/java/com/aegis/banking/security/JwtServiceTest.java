package com.aegis.banking.security;

import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {
    @Test
    void generatedTokenCanBeValidated() {
        JwtService jwtService = new JwtService("change-this-secret-to-at-least-256-bits-in-production-please", 15);
        UserDetails user = User.withUsername("customer@test.com").password("hash").authorities("ROLE_CUSTOMER").build();

        String token = jwtService.generateAccessToken(user, Map.of("roles", "CUSTOMER"));

        assertThat(jwtService.extractUsername(token)).isEqualTo("customer@test.com");
        assertThat(jwtService.isValid(token, user)).isTrue();
    }
}
