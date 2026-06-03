package com.aegis.banking.repository;

import com.aegis.banking.entity.Account;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long> {
    Optional<Account> findByAccountNumber(String accountNumber);
    Page<Account> findByUserEmail(String email, Pageable pageable);
    Page<Account> findByUserUsername(String username, Pageable pageable);
    boolean existsByAccountNumber(String accountNumber);
}
