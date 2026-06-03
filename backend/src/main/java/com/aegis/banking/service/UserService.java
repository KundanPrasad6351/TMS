package com.aegis.banking.service;

import com.aegis.banking.dto.ChangePasswordRequest;
import com.aegis.banking.dto.ProfileUpdateRequest;
import com.aegis.banking.dto.UserResponse;
import com.aegis.banking.entity.User;
import com.aegis.banking.exception.BankingException;
import com.aegis.banking.exception.ResourceNotFoundException;
import com.aegis.banking.repository.UserRepository;
import com.aegis.banking.util.BankingMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public UserResponse me(Authentication authentication) {
        return userRepository.findByUsername(authentication.getName())
            .map(BankingMapper::toUserResponse)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Transactional
    public UserResponse updateMe(ProfileUpdateRequest request, Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setFullName(request.fullName());
        user.setPhone(request.phone());
        return BankingMapper.toUserResponse(user);
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request, Authentication authentication) {
        if (!request.newPassword().equals(request.confirmPassword())) {
            throw new BankingException("New password and confirm password must match", HttpStatus.BAD_REQUEST);
        }
        User user = userRepository.findByUsername(authentication.getName())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BankingException("Current password is incorrect", HttpStatus.FORBIDDEN);
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public Page<UserResponse> users(Pageable pageable) {
        return userRepository.findAll(pageable).map(BankingMapper::toUserResponse);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public UserResponse setLocked(Long userId, boolean locked) {
        User user = userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setLocked(locked);
        if (!locked) {
            user.setFailedLoginAttempts(0);
        }
        return BankingMapper.toUserResponse(user);
    }
}
