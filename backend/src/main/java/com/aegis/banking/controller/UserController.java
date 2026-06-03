package com.aegis.banking.controller;

import com.aegis.banking.dto.*;
import com.aegis.banking.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;

    @GetMapping("/me")
    public ApiResponse<UserResponse> me(Authentication authentication) {
        return ApiResponse.ok("Profile fetched", userService.me(authentication));
    }

    @PutMapping("/me")
    public ApiResponse<UserResponse> updateMe(@Valid @RequestBody ProfileUpdateRequest request, Authentication authentication) {
        return ApiResponse.ok("Profile updated", userService.updateMe(request, authentication));
    }

    @PostMapping("/me/password")
    public ApiResponse<Void> changePassword(@Valid @RequestBody ChangePasswordRequest request, Authentication authentication) {
        userService.changePassword(request, authentication);
        return ApiResponse.ok("Password updated", null);
    }
}
