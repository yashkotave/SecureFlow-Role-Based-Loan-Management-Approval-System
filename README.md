# Loan Management System

A RESTful backend for managing loan applications, built with Spring Boot. Supports customer self-service loan applications and admin-driven approval workflows, secured with JWT-based authentication and role-based authorization.

## Tech Stack

- **Java 17**
- **Spring Boot 3.3.4**
- **Spring Web** — REST API layer
- **Spring Data JPA / Hibernate** — ORM
- **MySQL** — persistence
- **Spring Security** — authentication & authorization
- **JWT (jjwt 0.12.6)** — stateless token-based auth
- **Lombok** — boilerplate reduction
- **Maven** — build tool

## Features

- User registration and login with JWT issuance
- Role-based access control (`ADMIN`, `CUSTOMER`)
- Customers can apply for loans, view their own loans, and check status
- Admins can view all loan applications and approve/reject pending ones
- Centralized validation and structured error responses
- Password hashing via BCrypt

## Prerequisites

- JDK 17+
- Maven 3.8+
- MySQL 8+ running locally (or accessible via network)

## Setup

### 1. Clone and configure the database

Create a MySQL database, or let the app auto-create it (see `application.properties` — `createDatabaseIfNotExist=true` is already set for the default config).

### 2. Configure `application.properties`

Located at `src/main/resources/application.properties`. Update the following before running:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/loan_management_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=changeme

jwt.secret=replace-this-with-a-long-random-base64-secret-before-running
jwt.expiration-ms=86400000
```

> **Important:** `jwt.secret` must be a long, random string (32+ characters) for HS256 signing to work. Generate one securely and never commit real secrets to version control — in production, load it from an environment variable instead.

### 3. Build and run

```bash
mvn clean install
mvn spring-boot:run
```

The application starts on `http://localhost:8080` by default.

## Project Structure

```
src/main/java/com/loanmgmt/loanmanagementsystem/
├── entity/         # JPA entities: User, Loan, Role, LoanStatus
├── repository/     # Spring Data JPA repositories
├── security/       # JWT service, filter, UserDetailsService
├── config/         # Spring Security configuration
├── service/        # Business logic: AuthService, LoanService
├── controller/     # REST controllers
├── dto/            # Request/response payloads
└── exception/      # Custom exceptions + global exception handler
```

## Authentication

All endpoints except `/api/auth/**` require a valid JWT in the `Authorization` header:

```
Authorization: Bearer <token>
```

Tokens are issued on successful registration or login and expire after the duration set in `jwt.expiration-ms` (default: 24 hours).

## Roles & Access

| Path prefix        | Required role |
|---------------------|----------------|
| `/api/auth/**`       | None (public) |
| `/api/customer/**`   | `CUSTOMER`    |
| `/api/admin/**`      | `ADMIN`       |

Role is set at registration via the optional `role` field (defaults to `CUSTOMER` if omitted).

## API Endpoints

### Auth

| Method | Endpoint | Access | Description |
|--------|----------|--------|--------------|
| POST | `/api/auth/register` | Public | Register a new user, returns a JWT |
| POST | `/api/auth/login` | Public | Authenticate, returns a JWT |

**Register — request body**
```json
{
  "fullName": "Jane Doe",
  "email": "jane@example.com",
  "password": "secret123",
  "role": "CUSTOMER"
}
```

**Login — request body**
```json
{
  "email": "jane@example.com",
  "password": "secret123"
}
```

**Auth response**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "fullName": "Jane Doe",
  "email": "jane@example.com",
  "role": "CUSTOMER"
}
```

### Customer (requires `CUSTOMER` role)

| Method | Endpoint | Description |
|--------|----------|--------------|
| POST | `/api/customer/loans` | Apply for a new loan |
| GET | `/api/customer/loans` | View all of your own loans |
| GET | `/api/customer/loans/{loanId}` | View a specific loan you applied for |

**Apply for a loan — request body**
```json
{
  "amount": 5000.00,
  "purpose": "Home renovation"
}
```

### Admin (requires `ADMIN` role)

| Method | Endpoint | Description |
|--------|----------|--------------|
| GET | `/api/admin/loans` | View all loan applications from every customer |
| PUT | `/api/admin/loans/{loanId}/decision` | Approve or reject a pending loan |

**Loan decision — request body**
```json
{
  "status": "APPROVED",
  "remarks": "Verified income documents, approved."
}
```

**Loan response (shared shape for customer & admin views)**
```json
{
  "id": 12,
  "amount": 5000.00,
  "purpose": "Home renovation",
  "status": "PENDING",
  "remarks": null,
  "appliedAt": "2026-08-09T10:15:30",
  "updatedAt": "2026-08-09T10:15:30",
  "applicantName": "Jane Doe",
  "applicantEmail": "jane@example.com"
}
```

## Error Responses

All errors return a consistent JSON structure:

```json
{
  "timestamp": "2026-08-09T10:15:30",
  "status": 404,
  "error": "Not Found",
  "message": "Loan not found",
  "path": "/api/customer/loans/99"
}
```

Validation errors additionally include a `fieldErrors` map with per-field messages.

| Status | Meaning |
|--------|---------|
| 400 | Bad request / validation failure / invalid loan state transition |
| 401 | Invalid credentials or missing/expired JWT |
| 403 | Authenticated but not authorized for this resource |
| 404 | Resource not found |
| 409 | Duplicate resource (e.g. email already registered) |
| 500 | Unexpected server error |

## Database Schema

Tables are auto-managed via `spring.jpa.hibernate.ddl-auto=update` for development convenience. For production, disable this and manage schema changes through migrations (e.g. Flyway or Liquibase) instead.

- **users** — `id`, `full_name`, `email` (unique), `password` (BCrypt hash), `role`, `created_at`
- **loans** — `id`, `user_id` (FK), `amount`, `purpose`, `status`, `remarks`, `applied_at`, `updated_at`

## Testing

Recommended flow when testing manually (e.g. via Postman):

1. `POST /api/auth/register` with `role: "CUSTOMER"` → save the returned token
2. `POST /api/auth/register` again with `role: "ADMIN"` → save that token separately
3. As the customer, `POST /api/customer/loans` to apply for a loan
4. As the customer, `GET /api/customer/loans` to confirm it appears with status `PENDING`
5. As the admin, `GET /api/admin/loans` to see it across all applicants
6. As the admin, `PUT /api/admin/loans/{id}/decision` to approve or reject it
7. As the customer, re-fetch the loan to confirm the status and remarks updated
8. Try accessing `/api/admin/**` with a customer token to confirm you get `403 Forbidden`

