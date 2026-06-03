package com.aegis.banking.controller;

import com.aegis.banking.dto.*;
import com.aegis.banking.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {
    private final TransactionService transactionService;

    @PostMapping("/{accountNumber}/deposit")
    public ApiResponse<TransactionResponse> deposit(
        @PathVariable String accountNumber,
        @Valid @RequestBody MoneyRequest request,
        Authentication authentication
    ) {
        return ApiResponse.ok("Deposit successful", transactionService.deposit(accountNumber, request, authentication));
    }

    @PostMapping("/{accountNumber}/withdraw")
    public ApiResponse<TransactionResponse> withdraw(
        @PathVariable String accountNumber,
        @Valid @RequestBody MoneyRequest request,
        Authentication authentication
    ) {
        return ApiResponse.ok("Withdrawal successful", transactionService.withdraw(accountNumber, request, authentication));
    }

    @PostMapping("/transfer")
    public ApiResponse<TransactionResponse> transfer(@Valid @RequestBody TransferRequest request, Authentication authentication) {
        return ApiResponse.ok("Transfer successful", transactionService.transfer(request, authentication));
    }

    @GetMapping("/{accountNumber}/history")
    public ApiResponse<Page<TransactionResponse>> history(
        @PathVariable String accountNumber,
        Authentication authentication,
        Pageable pageable
    ) {
        return ApiResponse.ok("Transaction history fetched", transactionService.statement(accountNumber, authentication, pageable));
    }

    @GetMapping("/{transactionId}/receipt")
    public ApiResponse<ReceiptResponse> receipt(@PathVariable Long transactionId, Authentication authentication) {
        return ApiResponse.ok("Receipt generated", transactionService.receipt(transactionId, authentication));
    }
}
