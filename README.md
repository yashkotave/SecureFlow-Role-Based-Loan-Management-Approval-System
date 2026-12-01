# SecureFlow – Role-Based Loan Management & Approval System

SecureFlow is a REST API for customer loan applications and role-based loan review. Customers can apply for and track their own loans; administrators can review applications, record decisions, and view portfolio statistics. The API uses Spring Security, JWT authentication, and structured validation errors.

## Tech Stack

- Java (the Maven build currently targets Java 21)
- Spring Boot 3.5.7
- Spring Web, Spring Data JPA, Spring Security, and Bean Validation
- MySQL 8+
- JWT with jjwt 0.13.0
- Maven

## Prerequisites

- JDK 21+
- Maven 3.8+ (or use the included Maven wrapper)
- MySQL 8+ locally or on a reachable host

## Configuration and startup

The application configuration is in `src/main/resources/application.yaml`. Environment variables can override these local development defaults:

| Environment variable | Purpose | Local default |
|---|---|---|
| `DB_PASSWORD` | MySQL root password used by the app and Docker Compose | `changeme` |
| `JWT_SECRET` | Key used to sign JWTs; use a private, random secret for every deployed environment | `dev-only-change-this-jwt-secret-before-deployment` |
| `SEED_ADMIN_EMAIL` | Email address for the initial admin account | `admin@secureflow.local` |
| `SEED_ADMIN_PASSWORD` | Password for the initial admin account (minimum 8 characters) | `dev-admin-password` |
| `APP_CORS_ALLOWED_ORIGINS` | Comma-separated allowed browser origins | `http://localhost:5173` |

Defaults are for local development only. Set private production values through the deployment environment or secret manager; do not commit real credentials or signing keys. The seed admin is created only when the database has no admin account. If the configured seed email belongs to a non-admin account, startup fails explicitly rather than changing that account's role.

Create a MySQL database or allow the configured JDBC URL to create it. To start the local MySQL container:

```bash
docker compose up -d mysql
```

Then build and run the API:

```bash
mvn clean install
mvn spring-boot:run
```

The API listens on `http://localhost:8080` by default. The React development server at `http://localhost:5173` is allowed by default; set `APP_CORS_ALLOWED_ORIGINS` to configure another origin.

## Running the full stack

### Local development

Start MySQL with Docker Compose:

```bash
docker compose up -d mysql
```

In one terminal, run the backend:

```bash
mvn spring-boot:run
```

In another terminal, run the frontend:

```bash
cd frontend
cp .env.example .env.local
npm ci
npm run dev
```

The frontend is available at `http://localhost:5173` and calls the backend at `http://localhost:8080` by default. Set `VITE_API_URL` in `frontend/.env.local` if the backend is hosted elsewhere.

### Run the complete stack with Docker Compose

Docker Compose starts MySQL by default. To additionally build and start the backend and production frontend:

```bash
docker compose --profile fullstack up --build
```

The application is served at `http://localhost:5173` and the API at `http://localhost:8080`. Compose reads `DB_PASSWORD`, `JWT_SECRET`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `APP_CORS_ALLOWED_ORIGINS`, and `VITE_API_URL` from the shell or a root `.env` file. Defaults are intended only for local development. The frontend’s `VITE_API_URL` is embedded during the image build.

## Authentication and access

Registration and login return a JWT. Send it on authenticated requests:

```http
Authorization: Bearer <token>
```

| Path | Access |
|---|---|
| `/api/auth/register`, `/api/auth/login` | Public |
| `/api/auth/me` | Authenticated |
| `/api/customer/**` | `CUSTOMER` |
| `/api/admin/**` | `ADMIN` |

Public registration always creates a `CUSTOMER`. The optional `role` request property is ignored; the initial admin account is provisioned only from `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`.

## API endpoints

### Auth

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a customer |
| POST | `/api/auth/login` | Authenticate and receive a JWT |
| GET | `/api/auth/me` | Return the authenticated user's `fullName`, `email`, and `role` |

Registration request:

```json
{
  "fullName": "Jane Doe",
  "email": "jane@example.com",
  "password": "secure-password"
}
```

Login request:

```json
{
  "email": "jane@example.com",
  "password": "secure-password"
}
```

Auth response:

```json
{
  "token": "<jwt>",
  "fullName": "Jane Doe",
  "email": "jane@example.com",
  "role": "CUSTOMER"
}
```

### Customer

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/customer/loans` | Apply for a loan |
| GET | `/api/customer/loans` | View your loans (paginated) |
| GET | `/api/customer/loans/{loanId}` | View one of your loans |

Apply request:

```json
{
  "amount": 5000.00,
  "purpose": "Home renovation"
}
```

Loan amount must be greater than zero and at most 1,000,000. Purpose must contain 5–255 characters.

### Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/loans` | View all applications, optionally filter by status |
| GET | `/api/admin/loans/stats` | View loan counts and total approved amount |
| PUT | `/api/admin/loans/{loanId}/decision` | Approve or reject a pending loan |

Both `GET /api/admin/loans` and `GET /api/customer/loans` accept `page` (zero-based, default `0`) and `size` (default `20`, maximum `100`). Admin loans additionally accepts `status` (`PENDING`, `APPROVED`, or `REJECTED`).

Paginated response shape:

```json
{
  "content": [],
  "page": 0,
  "size": 20,
  "totalElements": 0,
  "totalPages": 0
}
```

The stats response contains `total`, `pending`, `approved`, `rejected`, and `totalApprovedAmount`.

Decision request:

```json
{
  "status": "APPROVED",
  "remarks": "Verified income documents."
}
```

Only pending loans can be decided. A rejection requires non-blank remarks.

## Error responses

Errors use a consistent JSON shape, including authentication and authorization errors:

```json
{
  "timestamp": "2026-12-01T10:00:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/customer/loans",
  "fieldErrors": {
    "amount": "Amount must be greater than zero"
  }
}
```

`fieldErrors` is included when applicable. HTTP 401 indicates missing or invalid authentication; HTTP 403 indicates an authenticated caller lacks permission.

## Database and tests

Hibernate manages the schema with `spring.jpa.hibernate.ddl-auto=update` for development. Use database migrations and a controlled schema strategy in production.

Run the test suite with:

```bash
mvn test
```

The MockMvc security and loan API tests use an isolated in-memory H2 database and do not require a running MySQL server.
