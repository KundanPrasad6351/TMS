# Aegis Banking Transaction Management System

Production-style banking transaction management system built with Java 17, Spring Boot 3, Spring Security JWT, Spring Data JPA, Hibernate, MySQL, Angular 17, and Angular Material.

## Features

- Register, login, refresh token, logout
- BCrypt password hashing and JWT route protection
- RBAC with `ADMIN` and `CUSTOMER`
- Create accounts, deposit, withdraw, transfer funds
- ACID transaction service layer with optimistic locking and retry
- Failed transaction attempts are recorded for audit/history while money movement rolls back safely
- Live dashboard summary endpoint for balances, monthly spending, account cards, and recent transactions
- Transaction history, statements, and text receipt generation
- Admin user/account/transaction dashboards
- Audit logs, Actuator health/metrics, Swagger/OpenAPI
- Angular Material dashboard with responsive sidebar, dark mode, forms, tables, charts, and toast notifications
- Docker, docker-compose, Flyway migrations, GitHub Actions CI

## Run Locally

Use your local MySQL server:

- Host: `localhost`
- Port: `3306`
- Username: `root`
- Password: `Kundan@6351`
- Database: `aegis_banking`

The backend will create the database automatically if your MySQL root user has permission.

Run backend:

```bash
cd backend
mvn spring-boot:run
```

Run frontend:

```bash
cd frontend
npm install
npm start
```

Demo users seeded by Flyway:

- username `admin` / password `password`
- username `customer` / password `password`

Demo account Transaction PIN:

- `1234`

## Docker

```bash
docker compose up --build
```

Frontend: `http://localhost:4200`  
Backend: `http://localhost:8080`  
Swagger: `http://localhost:8080/swagger-ui.html`  
Actuator health: `http://localhost:8080/actuator/health`

## Project Structure

```text
backend/src/main/java/com/aegis/banking
  config, controller, dto, entity, exception, repository, security, service, util
frontend/src/app
  components, guards, interceptors, models, pages, services
database
docs
```

See [docs/ARCHITECTURE.md](/Users/kundan6351/Desktop/%20coding%20%20/Projects/BankingTMSystem/docs/ARCHITECTURE.md) and [docs/API.md](/Users/kundan6351/Desktop/%20coding%20%20/Projects/BankingTMSystem/docs/API.md).
