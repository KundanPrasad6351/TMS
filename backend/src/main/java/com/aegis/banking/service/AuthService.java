package com.aegis.banking.service;

import com.aegis.banking.dto.*;
import com.aegis.banking.entity.RefreshToken;
import com.aegis.banking.entity.Role;
import com.aegis.banking.entity.RoleName;
import com.aegis.banking.entity.User;
import com.aegis.banking.exception.BankingException;
import com.aegis.banking.exception.ResourceNotFoundException;
import com.aegis.banking.repository.RefreshTokenRepository;
import com.aegis.banking.repository.RoleRepository;
import com.aegis.banking.repository.UserRepository;
import com.aegis.banking.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final AuditService auditService;
    private final RateLimitService rateLimitService;

    @Value("${security.jwt.refresh-token-days}")
    private long refreshTokenDays;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (!request.password().equals(request.confirmPassword())) {
            throw new BankingException("Password and confirm password must match", HttpStatus.BAD_REQUEST);
        }
        if (userRepository.existsByUsername(request.username().toLowerCase())) {
            throw new BankingException("Username already registered", HttpStatus.CONFLICT);
        }
        if (userRepository.existsByEmail(request.email())) {
            throw new BankingException("Email already registered", HttpStatus.CONFLICT);
        }
        if (userRepository.existsByPhone(request.phone())) {
            throw new BankingException("Phone number already registered", HttpStatus.CONFLICT);
        }
        Role customer = roleRepository.findByName(RoleName.CUSTOMER)
            .orElseThrow(() -> new ResourceNotFoundException("CUSTOMER role not configured"));
        User user = new User();
        user.setUsername(request.username().toLowerCase());
        user.setFullName(request.fullName());
        user.setDateOfBirth(request.dateOfBirth());
        user.setGender(request.gender());
        user.setEmail(request.email().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setPhone(request.phone());
        user.getRoles().add(customer);
        userRepository.save(user);
        auditService.record("USER_REGISTERED", "User", String.valueOf(user.getId()), "{\"email\":\"" + user.getEmail() + "\"}");
        return issueTokens(user);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String username = request.username().toLowerCase();
        rateLimitService.check("login:" + username);
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));
        try {
            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(username, request.password()));
        } catch (BadCredentialsException ex) {
            user.setFailedLoginAttempts(user.getFailedLoginAttempts() + 1);
            if (user.getFailedLoginAttempts() >= 5) {
                user.setLocked(true);
            }
            throw ex;
        }
        rateLimitService.reset("login:" + username);
        user.setFailedLoginAttempts(0);
        user.setLastLoginAt(Instant.now());
        auditService.record("USER_LOGIN", "User", String.valueOf(user.getId()), "{}");
        return issueTokens(user);
    }

    @Transactional(readOnly = true)
    public void verifyForgotPassword(ForgotPasswordVerifyRequest request) {
        rateLimitService.check("forgot-password:" + request.email().toLowerCase());
        userRepository.findByEmailAndPhone(request.email().toLowerCase(), request.phone())
            .orElseThrow(() -> new BankingException("Email and phone number do not match", HttpStatus.NOT_FOUND));
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        if (!request.newPassword().equals(request.confirmPassword())) {
            throw new BankingException("New password and confirm password must match", HttpStatus.BAD_REQUEST);
        }
        User user = userRepository.findByEmailAndPhone(request.email().toLowerCase(), request.phone())
            .orElseThrow(() -> new BankingException("Email and phone number do not match", HttpStatus.NOT_FOUND));
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        rateLimitService.reset("forgot-password:" + request.email().toLowerCase());
        auditService.record("PASSWORD_RESET", "User", String.valueOf(user.getId()), "{}");
    }

    @Transactional
    public AuthResponse refresh(RefreshTokenRequest request) {
        RefreshToken token = refreshTokenRepository.findByTokenAndRevokedFalse(request.refreshToken())
            .orElseThrow(() -> new BankingException("Invalid refresh token", HttpStatus.UNAUTHORIZED));
        if (token.getExpiresAt().isBefore(Instant.now())) {
            token.setRevoked(true);
            throw new BankingException("Refresh token expired", HttpStatus.UNAUTHORIZED);
        }
        return issueTokens(token.getUser());
    }

    @Transactional
    public void logout(RefreshTokenRequest request) {
        refreshTokenRepository.findByTokenAndRevokedFalse(request.refreshToken()).ifPresent(token -> token.setRevoked(true));
    }

    private AuthResponse issueTokens(User user) {
        Set<String> roles = user.getRoles().stream().map(role -> role.getName().name()).collect(Collectors.toSet());
        UserDetails principal = org.springframework.security.core.userdetails.User.builder()
            .username(user.getUsername())
            .password(user.getPasswordHash())
            .authorities(roles.stream().map(role -> "ROLE_" + role).toArray(String[]::new))
            .build();
        String accessToken = jwtService.generateAccessToken(principal, Map.of("roles", roles, "userId", user.getId()));
        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setToken(UUID.randomUUID().toString() + UUID.randomUUID());
        refreshToken.setUser(user);
        refreshToken.setExpiresAt(Instant.now().plusSeconds(refreshTokenDays * 86400));
        refreshTokenRepository.save(refreshToken);
        return new AuthResponse(accessToken, refreshToken.getToken(), "Bearer", user.getId(), user.getFullName(), user.getEmail(), roles);
    }
}
