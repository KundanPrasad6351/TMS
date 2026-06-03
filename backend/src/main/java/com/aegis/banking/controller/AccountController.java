package com.aegis.banking.controller;

import com.aegis.banking.dto.*;
import com.aegis.banking.service.AccountService;
import com.aegis.banking.service.DashboardService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {
    private final AccountService accountService;
    private final DashboardService dashboardService;

    @PostMapping
    public ApiResponse<AccountResponse> create(@Valid @RequestBody CreateAccountRequest request, Authentication authentication) {
        return ApiResponse.ok("Account created", accountService.createAccount(request, authentication));
    }

    @GetMapping
    public ApiResponse<Page<AccountResponse>> myAccounts(Authentication authentication, Pageable pageable) {
        return ApiResponse.ok("Accounts fetched", accountService.myAccounts(authentication, pageable));
    }

    @GetMapping("/dashboard")
    public ApiResponse<DashboardSummaryResponse> dashboard(Authentication authentication) {
        return ApiResponse.ok("Dashboard summary fetched", dashboardService.summary(authentication));
    }

    @GetMapping("/{accountNumber}")
    public ApiResponse<AccountResponse> get(@PathVariable String accountNumber, Authentication authentication) {
        return ApiResponse.ok("Account fetched", accountService.getAccount(accountNumber, authentication));
    }

    @DeleteMapping("/{accountNumber}")
    public ApiResponse<AccountResponse> unlink(
        @PathVariable String accountNumber,
        @Valid @RequestBody PinVerificationRequest request,
        Authentication authentication
    ) {
        return ApiResponse.ok("Account unlinked", accountService.unlinkAccount(accountNumber, request, authentication));
    }

    @PostMapping("/pin/change")
    public ApiResponse<AccountResponse> changePin(@Valid @RequestBody ChangeTransactionPinRequest request, Authentication authentication) {
        return ApiResponse.ok("Transaction PIN updated", accountService.changeTransactionPin(request, authentication));
    }

    @PostMapping("/pin/forgot")
    public ApiResponse<AccountResponse> forgotPin(@Valid @RequestBody ForgotTransactionPinRequest request) {
        return ApiResponse.ok("Transaction PIN reset", accountService.forgotTransactionPin(request));
    }
}
