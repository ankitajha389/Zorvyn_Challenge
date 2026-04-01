# Zorvyn Finance Backend v2.0

A production-grade RESTful API for financial data management with JWT authentication, role-based access control (RBAC), MongoDB persistence, and security hardening.

---

## Tech Stack

| Technology              | Purpose                          |
|-------------------------|----------------------------------|
| Node.js                 | Runtime                          |
| Express.js              | Web framework                    |
| MongoDB + Mongoose      | Database + ODM                   |
| JSON Web Tokens (JWT)   | Authentication                   |
| bcryptjs                | Password + token hashing         |
| Joi                     | Request validation               |
| Helmet                  | Secure HTTP headers              |
| express-rate-limit      | Rate limiting                    |
| express-mongo-sanitize  | NoSQL injection prevention       |
| Morgan                  | Request logging                  |
| dotenv                  | Environment configuration        |

---

## Dependencies

```json
{
    "bcryptjs": "^2.4.3",
    "dotenv": "^16.4.5",
    "express": "^4.18.2",
    "express-mongo-sanitize": "^2.2.0",
    "express-rate-limit": "^7.3.1",
    "helmet": "^7.1.0",
    "joi": "^17.13.1",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^8.4.1",
    "morgan": "^1.10.0",
    "cookie-parser": "^1.4.6"
}
```

---

## Project Structure

```
Zorvyn_backend/
├── config/
│   └── db.js                   # MongoDB connection
├── constants/
│   └── roles.js                # ROLES, ROLE_LEVELS, RECORD_TYPES
├── controllers/
│   ├── userController.js       # Auth + user management logic
│   ├── recordController.js     # Financial record CRUD logic
│   └── dashboardController.js  # Aggregation-based summary logic
├── middleware/
│   ├── authMiddleware.js       # JWT protect + role authorize
│   ├── errorHandler.js         # Centralized error handler
│   └── requestId.js            # Unique request ID per request
├── models/
│   ├── User.js                 # Mongoose User schema
│   └── Record.js               # Mongoose Record schema
├── routes/
│   ├── userRoutes.js
│   ├── recordRoutes.js
│   └── dashboardRoutes.js
├── utils/
│   ├── asyncHandler.js         # Async error wrapper
│   ├── response.js             # Standardised JSON helpers
│   └── validate.js             # Joi schemas + validate middleware
├── .env.example                # Environment variable reference
├── .gitignore
├── package.json
├── README.md
└── server.js                   # App entry point
```

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/zorvyn_finance
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your_super_secret_refresh_key
JWT_REFRESH_EXPIRES_IN=7d
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
ALLOWED_ORIGINS=http://localhost:3000
FRONTEND_URL=http://localhost:3000
```

### 3. Start the server

```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

Server runs on **http://localhost:5000** by default.

---

## Authentication Flow

1. Register or Login → receive `accessToken` (15 min) + `refreshToken` cookie (7 days)
2. Send `Authorization: Bearer <accessToken>` on all protected requests
3. When access token expires → call `POST /api/users/refresh` to get a new one
4. Call `POST /api/users/logout` to invalidate the session

---

## Role-Based Access Control

| Role      | Level | Permissions                                      |
|-----------|-------|--------------------------------------------------|
| `admin`   | 3     | Full access — all endpoints                      |
| `analyst` | 2     | Create records, view dashboard, read users       |
| `viewer`  | 1     | Read-only access to records and users            |

---

## API Endpoints

All routes are prefixed with `/api`.

---

### Auth & Users — `/api/users`

| Method | Endpoint                        | Auth Required | Role    | Purpose                                      |
|--------|---------------------------------|---------------|---------|----------------------------------------------|
| POST   | /api/users/register             | No            | —       | Register a new user, returns JWT tokens      |
| POST   | /api/users/login                | No            | —       | Login with email + password, returns tokens  |
| POST   | /api/users/refresh              | Cookie        | —       | Get a new access token using refresh cookie  |
| POST   | /api/users/logout               | Bearer        | any     | Logout and invalidate refresh token          |
| POST   | /api/users/forgot-password      | No            | —       | Request a password reset link (10 min expiry)|
| POST   | /api/users/reset-password/:token| No            | —       | Reset password using token from reset link   |
| GET    | /api/users/me                   | Bearer        | any     | Get your own profile                         |
| PUT    | /api/users/me                   | Bearer        | any     | Update your own name or email                |
| PUT    | /api/users/change-password      | Bearer        | any     | Change password (requires current password)  |
| POST   | /api/users                      | Bearer        | admin   | Admin creates a new user                     |
| GET    | /api/users                      | Bearer        | viewer+ | List all active users                        |
| DELETE | /api/users/:id                  | Bearer        | admin   | Soft-delete a user (sets active = false)     |

#### POST /api/users/register — Body
```json
{
    "name": "Alice",
    "email": "alice@example.com",
    "password": "password123",
    "role": "admin"
}
```

#### POST /api/users/login — Body
```json
{
    "email": "alice@example.com",
    "password": "password123"
}
```

#### POST /api/users/login — Response
```json
{
    "success": true,
    "data": {
        "accessToken": "<jwt>",
        "user": {
            "id": "664f...",
            "name": "Alice",
            "email": "alice@example.com",
            "role": "admin"
        }
    }
}
```

#### PUT /api/users/change-password — Body
```json
{
    "currentPassword": "password123",
    "newPassword": "newpassword456"
}
```

#### POST /api/users/forgot-password — Body
```json
{
    "email": "alice@example.com"
}
```

#### POST /api/users/reset-password/:token — Body
```json
{
    "password": "brandnewpassword123"
}
```

---

### Financial Records — `/api/records`

All record endpoints require `Authorization: Bearer <accessToken>`.

| Method | Endpoint             | Role      | Purpose                                        |
|--------|----------------------|-----------|------------------------------------------------|
| POST   | /api/records         | analyst+  | Create a new financial record                  |
| GET    | /api/records         | viewer+   | Get all records (supports filters + pagination)|
| GET    | /api/records/:id     | viewer+   | Get a single record by ID                      |
| PUT    | /api/records/:id     | admin     | Update a record by ID                          |
| DELETE | /api/records/:id     | admin     | Delete a record by ID                          |

#### POST /api/records — Body
```json
{
    "amount": 5000,
    "type": "income",
    "category": "salary",
    "date": "2024-06-01",
    "note": "June salary"
}
```

> `date` defaults to now. `note` is optional.

#### GET /api/records — Query Parameters

| Parameter  | Type   | Description                            | Example                  |
|------------|--------|----------------------------------------|--------------------------|
| `type`     | string | Filter by `income` or `expense`        | `?type=income`           |
| `category` | string | Filter by category (case-insensitive)  | `?category=salary`       |
| `from`     | date   | Records on or after this date          | `?from=2024-01-01`       |
| `to`       | date   | Records on or before this date         | `?to=2024-12-31`         |
| `page`     | number | Page number (default: 1)               | `?page=2`                |
| `limit`    | number | Results per page (default: 20)         | `?limit=5`               |

Filters can be combined:
```
GET /api/records?type=expense&category=food&from=2024-01-01&to=2024-12-31&page=1&limit=10
```

#### GET /api/records — Response
```json
{
    "success": true,
    "data": {
        "records": [ { ... } ],
        "pagination": {
            "total": 42,
            "page": 1,
            "limit": 20,
            "pages": 3
        }
    }
}
```

#### PUT /api/records/:id — Body (all fields optional, at least 1 required)
```json
{
    "amount": 4500,
    "note": "Updated amount"
}
```

---

### Dashboard — `/api/dashboard`

| Method | Endpoint        | Role      | Purpose                                         |
|--------|-----------------|-----------|-------------------------------------------------|
| GET    | /api/dashboard  | analyst+  | Financial summary with optional date range      |

#### GET /api/dashboard — Query Parameters

| Parameter | Type | Description                    | Example            |
|-----------|------|--------------------------------|--------------------|
| `from`    | date | Summarise records from date    | `?from=2024-01-01` |
| `to`      | date | Summarise records up to date   | `?to=2024-12-31`   |

#### GET /api/dashboard — Response
```json
{
    "success": true,
    "data": {
        "totalRecords": 10,
        "totalIncome": 20000,
        "totalExpense": 5000,
        "netBalance": 15000,
        "dateRange": { "from": "2024-01-01", "to": "2024-12-31" },
        "categoryBreakdown": {
            "salary":  { "income": 20000, "expense": 0 },
            "food":    { "income": 0,     "expense": 3000 },
            "utilities": { "income": 0,   "expense": 2000 }
        }
    }
}
```

---

## Access Control Matrix

| Action                  | Admin | Analyst | Viewer |
|-------------------------|-------|---------|--------|
| Register / Login        | ✅    | ✅      | ✅     |
| View own profile        | ✅    | ✅      | ✅     |
| Update own profile      | ✅    | ✅      | ✅     |
| Change own password     | ✅    | ✅      | ✅     |
| Create user (admin)     | ✅    | ❌      | ❌     |
| View all users          | ✅    | ✅      | ✅     |
| Soft-delete user        | ✅    | ❌      | ❌     |
| Create record           | ✅    | ✅      | ❌     |
| View records            | ✅    | ✅      | ✅     |
| Update record           | ✅    | ❌      | ❌     |
| Delete record           | ✅    | ❌      | ❌     |
| View dashboard          | ✅    | ✅      | ❌     |

---

## Security Features

| Feature                        | Implementation                                      |
|--------------------------------|-----------------------------------------------------|
| Password hashing               | bcrypt, 12 rounds                                   |
| JWT access tokens              | 15 minute expiry, signed with JWT_SECRET            |
| Refresh tokens                 | 7 day expiry, bcrypt-hashed before storing in DB    |
| HTTP-only cookies              | Refresh token sent as secure HTTP-only cookie       |
| Secure HTTP headers            | Helmet middleware                                   |
| Rate limiting (global)         | 100 requests per 15 minutes                         |
| Rate limiting (auth routes)    | 20 requests per 15 minutes                         |
| NoSQL injection prevention     | express-mongo-sanitize                              |
| Request body size limit        | 10kb max                                            |
| CORS                           | Restricted to ALLOWED_ORIGINS env variable          |
| Request tracing                | Unique X-Request-ID on every request and error      |
| Graceful shutdown              | SIGTERM/SIGINT closes DB before process exits       |

---

## Response Format

All responses follow a consistent envelope:

**Success:**
```json
{
    "success": true,
    "data": { ... }
}
```

**Error:**
```json
{
    "success": false,
    "message": "Descriptive error message",
    "requestId": "uuid-for-tracing"
}
```

---

## HTTP Status Codes

| Status | Meaning                              |
|--------|--------------------------------------|
| 200    | OK                                   |
| 201    | Created                              |
| 400    | Validation error / bad request       |
| 401    | Unauthenticated (missing/invalid JWT)|
| 403    | Forbidden (insufficient role)        |
| 404    | Resource not found                   |
| 409    | Conflict (duplicate email)           |
| 429    | Too many requests (rate limited)     |
| 500    | Internal server error                |
