package com.aegis.banking.controller;

import com.aegis.banking.dto.*;
import com.aegis.banking.service.AdminService;
import com.aegis.banking.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {
    private final UserService userService;
    private final AdminService adminService;

    @GetMapping("/users")
    public ApiResponse<Page<UserResponse>> users(Pageable pageable) {
        return ApiResponse.ok("Users fetched", userService.users(pageable));
    }

    @PatchMapping("/users/{userId}/lock")
    public ApiResponse<UserResponse> lock(@PathVariable Long userId, @RequestBody Map<String, Boolean> request) {
        return ApiResponse.ok("User lock state updated", userService.setLocked(userId, Boolean.TRUE.equals(request.get("locked"))));
    }

    @GetMapping("/accounts")
    public ApiResponse<Page<AccountResponse>> accounts(Pageable pageable) {
        return ApiResponse.ok("Accounts fetched", adminService.accounts(pageable));
    }

    @GetMapping("/transactions")
    public ApiResponse<Page<TransactionResponse>> transactions(Pageable pageable) {
        return ApiResponse.ok("Transactions fetched", adminService.transactions(pageable));
    }
}
