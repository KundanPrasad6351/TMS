package com.aegis.banking.service;

import com.aegis.banking.dto.AccountResponse;
import com.aegis.banking.dto.ChangeTransactionPinRequest;
import com.aegis.banking.dto.CreateAccountRequest;
import com.aegis.banking.dto.ForgotTransactionPinRequest;
import com.aegis.banking.dto.PinVerificationRequest;
import com.aegis.banking.entity.Account;
import com.aegis.banking.entity.AccountStatus;
import com.aegis.banking.entity.User;
import com.aegis.banking.exception.BankingException;
import com.aegis.banking.exception.ForbiddenOperationException;
import com.aegis.banking.exception.ResourceNotFoundException;
import com.aegis.banking.repository.AccountRepository;
import com.aegis.banking.repository.UserRepository;
import com.aegis.banking.util.BankingMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.http.HttpStatus;

@Service
@RequiredArgsConstructor
public class AccountService {
    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final AuditService auditService;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public AccountResponse createAccount(CreateAccountRequest request, Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
            .or(() -> userRepository.findByUsername(authentication.getName()))
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        validateCreateAccount(request);
        Account account = new Account();
        account.setAccountName(request.accountName());
        account.setAccountType(request.accountType());
        account.setStatus(AccountStatus.ACTIVE);
        account.setAccountNumber(request.accountNumber());
        account.setTransactionPinHash(passwordEncoder.encode(request.transactionPin()));
        account.setUser(user);
        accountRepository.save(account);
        auditService.record("ACCOUNT_CREATED", "Account", account.getAccountNumber(), "{}");
        return BankingMapper.toAccountResponse(account);
    }

    @Transactional(readOnly = true)
    public Page<AccountResponse> myAccounts(Authentication authentication, Pageable pageable) {
        return accountRepository.findByUserUsername(authentication.getName(), pageable)
            .map(BankingMapper::toAccountResponse);
    }

    @Transactional(readOnly = true)
    public AccountResponse getAccount(String accountNumber, Authentication authentication) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
            .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        assertOwnerOrAdmin(account, authentication);
        return BankingMapper.toAccountResponse(account);
    }

    @Transactional
    public AccountResponse unlinkAccount(String accountNumber, PinVerificationRequest request, Authentication authentication) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
            .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        assertOwnerOrAdmin(account, authentication);
        verifyPin(account, request.transactionPin());
        account.setStatus(AccountStatus.CLOSED);
        auditService.record("ACCOUNT_UNLINKED", "Account", accountNumber, "{}");
        return BankingMapper.toAccountResponse(account);
    }

    @Transactional
    public AccountResponse changeTransactionPin(ChangeTransactionPinRequest request, Authentication authentication) {
        Account account = accountRepository.findByAccountNumber(request.accountNumber())
            .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        assertOwnerOrAdmin(account, authentication);
        verifyPin(account, request.oldPin());
        if (!request.newPin().equals(request.confirmNewPin())) {
            throw new BankingException("New PIN and confirm PIN must match", HttpStatus.BAD_REQUEST);
        }
        account.setTransactionPinHash(passwordEncoder.encode(request.newPin()));
        auditService.record("TRANSACTION_PIN_CHANGED", "Account", account.getAccountNumber(), "{}");
        return BankingMapper.toAccountResponse(account);
    }

    @Transactional
    public AccountResponse forgotTransactionPin(ForgotTransactionPinRequest request) {
        if (!request.newPin().equals(request.confirmPin())) {
            throw new BankingException("New PIN and confirm PIN must match", HttpStatus.BAD_REQUEST);
        }
        Account account = accountRepository.findByAccountNumber(request.accountNumber())
            .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        User user = account.getUser();
        if (!user.getEmail().equalsIgnoreCase(request.email()) || !user.getPhone().equals(request.phone())) {
            throw new BankingException("Identity verification failed", HttpStatus.NOT_FOUND);
        }
        account.setTransactionPinHash(passwordEncoder.encode(request.newPin()));
        auditService.record("TRANSACTION_PIN_RESET", "Account", account.getAccountNumber(), "{}");
        return BankingMapper.toAccountResponse(account);
    }

    public void verifyPin(Account account, String rawPin) {
        if (!passwordEncoder.matches(rawPin, account.getTransactionPinHash())) {
            throw new BankingException("Invalid transaction PIN", HttpStatus.FORBIDDEN);
        }
    }

    void assertOwnerOrAdmin(Account account, Authentication authentication) {
        boolean admin = authentication.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (!admin && !account.getUser().getUsername().equals(authentication.getName())) {
            throw new ForbiddenOperationException("You do not have access to this account");
        }
    }

    private void validateCreateAccount(CreateAccountRequest request) {
        if (!request.accountNumber().equals(request.confirmAccountNumber())) {
            throw new BankingException("Account number and confirm account number must match", HttpStatus.BAD_REQUEST);
        }
        if (!request.transactionPin().equals(request.confirmTransactionPin())) {
            throw new BankingException("Transaction PIN and confirm PIN must match", HttpStatus.BAD_REQUEST);
        }
        if (accountRepository.existsByAccountNumber(request.accountNumber())) {
            throw new BankingException("Account number already exists", HttpStatus.CONFLICT);
        }
    }
}
