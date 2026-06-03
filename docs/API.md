# API Summary

Base URL: `http://localhost:8080`

## Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`

## Accounts
- `POST /api/accounts`
- `GET /api/accounts`
- `GET /api/accounts/dashboard`
- `GET /api/accounts/{accountNumber}`

## Transactions
- `POST /api/transactions/{accountNumber}/deposit`
- `POST /api/transactions/{accountNumber}/withdraw`
- `POST /api/transactions/transfer`
- `GET /api/transactions/{accountNumber}/history?page=0&size=20&sort=createdAt,desc`
- `GET /api/transactions/{transactionId}/receipt`

## Admin
- `GET /api/admin/users`
- `PATCH /api/admin/users/{userId}/lock`
- `GET /api/admin/accounts`
- `GET /api/admin/transactions`

OpenAPI UI: `http://localhost:8080/swagger-ui.html`
