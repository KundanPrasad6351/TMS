# Aegis Banking Architecture

## System Architecture

```mermaid
flowchart LR
  Browser["Angular 17 Banking UI"] --> API["Spring Boot REST API"]
  API --> Security["Spring Security JWT RBAC"]
  API --> Services["Transactional Service Layer"]
  Services --> JPA["Spring Data JPA / Hibernate"]
  JPA --> MySQL["MySQL"]
  Services --> Audit["Audit Logs"]
  API --> Actuator["Actuator / OpenAPI"]
```

## Database Model

```mermaid
erDiagram
  users ||--o{ accounts : owns
  users }o--o{ roles : has
  accounts ||--o{ transactions : source
  accounts ||--o{ transactions : destination
  users ||--o{ audit_logs : performs
  users ||--o{ beneficiaries : manages
  accounts ||--o{ beneficiaries : references
```

## Transfer Sequence

```mermaid
sequenceDiagram
  participant U as Customer
  participant A as Angular
  participant API as Spring API
  participant S as TransactionService
  participant DB as MySQL
  U->>A: Submit transfer
  A->>API: POST /api/transactions/transfer
  API->>S: validate JWT and request
  S->>DB: load source and destination accounts
  S->>S: verify ownership, status, funds
  S->>DB: debit, credit, insert transaction
  DB-->>S: commit or rollback
  S-->>API: transaction response
  API-->>A: standard API response
```

## ACID and Concurrency

Money movement is implemented inside `@Transactional` service methods using `Isolation.REPEATABLE_READ`. Account rows include `@Version`, so concurrent updates produce optimistic locking conflicts. Spring Retry retries transient conflicts up to three times before returning HTTP `409`.

Failed withdrawals and transfers are written to the transaction ledger by `TransactionFailureRecorder` in a separate `REQUIRES_NEW` transaction. This preserves auditability while the main money movement transaction still rolls back on validation failures such as insufficient funds, same-account transfers, or daily transfer limit violations.

The Angular dashboard calls `GET /api/accounts/dashboard` for persisted account balances, active-account counts, monthly transfer spending, and recent transaction history.
