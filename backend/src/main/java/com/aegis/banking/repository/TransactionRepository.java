package com.aegis.banking.repository;

import com.aegis.banking.entity.Transaction;
import com.aegis.banking.entity.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    @Query("""
        select t from Transaction t
        where t.sourceAccount.accountNumber = :accountNumber
           or t.destinationAccount.accountNumber = :accountNumber
        """)
    Page<Transaction> findStatement(@Param("accountNumber") String accountNumber, Pageable pageable);

    @Query("""
        select coalesce(sum(t.amount), 0) from Transaction t
        where t.sourceAccount.accountNumber = :accountNumber
          and t.transactionType = :type
          and t.createdAt between :start and :end
          and t.status = com.aegis.banking.entity.TransactionStatus.SUCCESS
        """)
    BigDecimal sumOutgoingByAccountAndTypeBetween(
        @Param("accountNumber") String accountNumber,
        @Param("type") TransactionType type,
        @Param("start") Instant start,
        @Param("end") Instant end
    );

    @Query("""
        select t from Transaction t
        where t.sourceAccount.user.username = :username
           or t.destinationAccount.user.username = :username
        order by t.createdAt desc
        """)
    List<Transaction> findRecentForUser(@Param("username") String username, Pageable pageable);
}
