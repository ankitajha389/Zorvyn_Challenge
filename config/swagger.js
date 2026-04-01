const swaggerJsdoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Zorvyn Finance API",
            version: "2.0.0",
            description: "Production-grade financial data management API with JWT authentication and role-based access control"
        },
        servers: [
            {
                url: process.env.API_URL || "http://localhost:5000",
                description: process.env.NODE_ENV === "production" ? "Production server" : "Development server"
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description: "Enter your access token from /api/users/login or /api/users/register"
                }
            },
            schemas: {
                // ── Auth ──────────────────────────────────────────────
                RegisterBody: {
                    type: "object",
                    required: ["name", "email", "password"],
                    properties: {
                        name: { type: "string", example: "Ankita" },
                        email: { type: "string", format: "email", example: "ankita@example.com" },
                        password: { type: "string", minLength: 8, example: "password123" },
                        role: { type: "string", enum: ["admin", "analyst", "viewer"], example: "admin" }
                    }
                },
                LoginBody: {
                    type: "object",
                    required: ["email", "password"],
                    properties: {
                        email: { type: "string", format: "email", example: "ankita@example.com" },
                        password: { type: "string", example: "password123" }
                    }
                },
                AuthResponse: {
                    type: "object",
                    properties: {
                        success: { type: "boolean", example: true },
                        data: {
                            type: "object",
                            properties: {
                                accessToken: { type: "string", example: "eyJhbGci..." },
                                user: {
                                    type: "object",
                                    properties: {
                                        id: { type: "string", example: "664f1a2b3c4d5e6f7a8b9c0d" },
                                        name: { type: "string", example: "Ankita" },
                                        email: { type: "string", example: "ankita@example.com" },
                                        role: { type: "string", example: "admin" }
                                    }
                                }
                            }
                        }
                    }
                },
                UpdateMeBody: {
                    type: "object",
                    minProperties: 1,
                    properties: {
                        name: { type: "string", example: "Ankita Updated" },
                        email: { type: "string", format: "email", example: "newemail@example.com" }
                    }
                },
                ChangePasswordBody: {
                    type: "object",
                    required: ["currentPassword", "newPassword"],
                    properties: {
                        currentPassword: { type: "string", example: "password123" },
                        newPassword: { type: "string", minLength: 8, example: "newpassword456" }
                    }
                },
                ForgotPasswordBody: {
                    type: "object",
                    required: ["email"],
                    properties: {
                        email: { type: "string", format: "email", example: "ankita@example.com" }
                    }
                },
                ResetPasswordBody: {
                    type: "object",
                    required: ["password"],
                    properties: {
                        password: { type: "string", minLength: 8, example: "brandnewpassword123" }
                    }
                },
                // ── User ──────────────────────────────────────────────
                User: {
                    type: "object",
                    properties: {
                        _id: { type: "string", example: "664f1a2b3c4d5e6f7a8b9c0d" },
                        name: { type: "string", example: "Ankita" },
                        email: { type: "string", example: "ankita@example.com" },
                        role: { type: "string", enum: ["admin", "analyst", "viewer"] },
                        active: { type: "boolean", example: true },
                        createdAt: { type: "string", format: "date-time" },
                        updatedAt: { type: "string", format: "date-time" }
                    }
                },
                CreateUserBody: {
                    type: "object",
                    required: ["name", "email", "password"],
                    properties: {
                        name: { type: "string", example: "Bob" },
                        email: { type: "string", format: "email", example: "bob@example.com" },
                        password: { type: "string", minLength: 8, example: "password123" },
                        role: { type: "string", enum: ["admin", "analyst", "viewer"], example: "viewer" }
                    }
                },
                // ── Record ────────────────────────────────────────────
                Record: {
                    type: "object",
                    properties: {
                        _id: { type: "string", example: "664f1a2b3c4d5e6f7a8b9c0e" },
                        amount: { type: "number", example: 5000 },
                        type: { type: "string", enum: ["income", "expense"] },
                        category: { type: "string", example: "salary" },
                        date: { type: "string", format: "date-time" },
                        note: { type: "string", example: "June salary" },
                        createdBy: { type: "string", example: "664f1a2b3c4d5e6f7a8b9c0d" },
                        createdAt: { type: "string", format: "date-time" },
                        updatedAt: { type: "string", format: "date-time" }
                    }
                },
                CreateRecordBody: {
                    type: "object",
                    required: ["amount", "type", "category"],
                    properties: {
                        amount: { type: "number", minimum: 0.01, example: 5000 },
                        type: { type: "string", enum: ["income", "expense"], example: "income" },
                        category: { type: "string", example: "salary" },
                        date: { type: "string", format: "date", example: "2024-06-01" },
                        note: { type: "string", example: "June salary" }
                    }
                },
                UpdateRecordBody: {
                    type: "object",
                    minProperties: 1,
                    properties: {
                        amount: { type: "number", minimum: 0.01, example: 4500 },
                        type: { type: "string", enum: ["income", "expense"] },
                        category: { type: "string", example: "freelance" },
                        date: { type: "string", format: "date" },
                        note: { type: "string", example: "Updated note" }
                    }
                },
                RecordsResponse: {
                    type: "object",
                    properties: {
                        success: { type: "boolean", example: true },
                        data: {
                            type: "object",
                            properties: {
                                records: { type: "array", items: { $ref: "#/components/schemas/Record" } },
                                pagination: {
                                    type: "object",
                                    properties: {
                                        total: { type: "integer", example: 42 },
                                        page: { type: "integer", example: 1 },
                                        limit: { type: "integer", example: 20 },
                                        pages: { type: "integer", example: 3 }
                                    }
                                }
                            }
                        }
                    }
                },
                // ── Dashboard ─────────────────────────────────────────
                DashboardResponse: {
                    type: "object",
                    properties: {
                        success: { type: "boolean", example: true },
                        data: {
                            type: "object",
                            properties: {
                                totalRecords: { type: "integer", example: 10 },
                                totalIncome: { type: "number", example: 20000 },
                                totalExpense: { type: "number", example: 5000 },
                                netBalance: { type: "number", example: 15000 },
                                dateRange: {
                                    type: "object",
                                    properties: {
                                        from: { type: "string", example: "2024-01-01" },
                                        to: { type: "string", example: "2024-12-31" }
                                    }
                                },
                                categoryBreakdown: {
                                    type: "object",
                                    additionalProperties: {
                                        type: "object",
                                        properties: {
                                            income: { type: "number" },
                                            expense: { type: "number" }
                                        }
                                    },
                                    example: {
                                        salary: { income: 20000, expense: 0 },
                                        food: { income: 0, expense: 3000 },
                                        utilities: { income: 0, expense: 2000 }
                                    }
                                }
                            }
                        }
                    }
                },
                // ── Shared ────────────────────────────────────────────
                SuccessMessage: {
                    type: "object",
                    properties: {
                        success: { type: "boolean", example: true },
                        data: {
                            type: "object",
                            properties: {
                                message: { type: "string", example: "Operation successful" }
                            }
                        }
                    }
                },
                ErrorResponse: {
                    type: "object",
                    properties: {
                        success: { type: "boolean", example: false },
                        message: { type: "string", example: "Descriptive error message" },
                        requestId: { type: "string", example: "uuid-for-tracing" }
                    }
                }
            },
            responses: {
                Unauthorized: {
                    description: "Missing or invalid JWT token",
                    content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } }
                },
                Forbidden: {
                    description: "Insufficient role permissions",
                    content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } }
                },
                NotFound: {
                    description: "Resource not found",
                    content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } }
                },
                ValidationError: {
                    description: "Validation error",
                    content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } }
                }
            }
        },
        tags: [
            { name: "Auth", description: "Register, login, logout, token refresh" },
            { name: "Profile", description: "Own profile management" },
            { name: "Users", description: "Admin user management" },
            { name: "Records", description: "Financial record CRUD" },
            { name: "Dashboard", description: "Financial summary and insights" }
        ],
        paths: {
            // ── Auth ──────────────────────────────────────────────────
            "/api/users/register": {
                post: {
                    tags: ["Auth"],
                    summary: "Register a new user",
                    requestBody: {
                        required: true,
                        content: { "application/json": { schema: { $ref: "#/components/schemas/RegisterBody" } } }
                    },
                    responses: {
                        201: { description: "Registered successfully", content: { "application/json": { schema: { $ref: "#/components/schemas/AuthResponse" } } } },
                        400: { $ref: "#/components/responses/ValidationError" },
                        409: { description: "Email already exists", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } }
                    }
                }
            },
            "/api/users/login": {
                post: {
                    tags: ["Auth"],
                    summary: "Login with email and password",
                    requestBody: {
                        required: true,
                        content: { "application/json": { schema: { $ref: "#/components/schemas/LoginBody" } } }
                    },
                    responses: {
                        200: { description: "Login successful", content: { "application/json": { schema: { $ref: "#/components/schemas/AuthResponse" } } } },
                        400: { $ref: "#/components/responses/ValidationError" },
                        401: { description: "Invalid credentials", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } }
                    }
                }
            },
            "/api/users/refresh": {
                post: {
                    tags: ["Auth"],
                    summary: "Refresh access token using refresh token cookie",
                    responses: {
                        200: { description: "New access token issued", content: { "application/json": { schema: { $ref: "#/components/schemas/AuthResponse" } } } },
                        401: { $ref: "#/components/responses/Unauthorized" }
                    }
                }
            },
            "/api/users/logout": {
                post: {
                    tags: ["Auth"],
                    summary: "Logout and invalidate refresh token",
                    security: [{ bearerAuth: [] }],
                    responses: {
                        200: { description: "Logged out successfully", content: { "application/json": { schema: { $ref: "#/components/schemas/SuccessMessage" } } } },
                        401: { $ref: "#/components/responses/Unauthorized" }
                    }
                }
            },
            "/api/users/forgot-password": {
                post: {
                    tags: ["Auth"],
                    summary: "Request a password reset link (valid 10 minutes)",
                    requestBody: {
                        required: true,
                        content: { "application/json": { schema: { $ref: "#/components/schemas/ForgotPasswordBody" } } }
                    },
                    responses: {
                        200: { description: "Reset link sent (always 200 to prevent email enumeration)", content: { "application/json": { schema: { $ref: "#/components/schemas/SuccessMessage" } } } },
                        400: { $ref: "#/components/responses/ValidationError" }
                    }
                }
            },
            "/api/users/reset-password/{token}": {
                post: {
                    tags: ["Auth"],
                    summary: "Reset password using token from reset link",
                    parameters: [{ name: "token", in: "path", required: true, schema: { type: "string" }, description: "Reset token from the reset link" }],
                    requestBody: {
                        required: true,
                        content: { "application/json": { schema: { $ref: "#/components/schemas/ResetPasswordBody" } } }
                    },
                    responses: {
                        200: { description: "Password reset successful, new tokens issued", content: { "application/json": { schema: { $ref: "#/components/schemas/AuthResponse" } } } },
                        400: { description: "Invalid or expired token", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } }
                    }
                }
            },
            // ── Profile ───────────────────────────────────────────────
            "/api/users/me": {
                get: {
                    tags: ["Profile"],
                    summary: "Get your own profile",
                    security: [{ bearerAuth: [] }],
                    responses: {
                        200: { description: "Profile data", content: { "application/json": { schema: { type: "object", properties: { success: { type: "boolean" }, data: { $ref: "#/components/schemas/User" } } } } } },
                        401: { $ref: "#/components/responses/Unauthorized" }
                    }
                },
                put: {
                    tags: ["Profile"],
                    summary: "Update your own name or email",
                    security: [{ bearerAuth: [] }],
                    requestBody: {
                        required: true,
                        content: { "application/json": { schema: { $ref: "#/components/schemas/UpdateMeBody" } } }
                    },
                    responses: {
                        200: { description: "Profile updated", content: { "application/json": { schema: { type: "object", properties: { success: { type: "boolean" }, data: { $ref: "#/components/schemas/User" } } } } } },
                        400: { $ref: "#/components/responses/ValidationError" },
                        401: { $ref: "#/components/responses/Unauthorized" }
                    }
                }
            },
            "/api/users/change-password": {
                put: {
                    tags: ["Profile"],
                    summary: "Change your password (requires current password)",
                    security: [{ bearerAuth: [] }],
                    requestBody: {
                        required: true,
                        content: { "application/json": { schema: { $ref: "#/components/schemas/ChangePasswordBody" } } }
                    },
                    responses: {
                        200: { description: "Password changed, new tokens issued", content: { "application/json": { schema: { $ref: "#/components/schemas/AuthResponse" } } } },
                        400: { $ref: "#/components/responses/ValidationError" },
                        401: { description: "Current password incorrect", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } }
                    }
                }
            },
            // ── Users (Admin) ─────────────────────────────────────────
            "/api/users": {
                post: {
                    tags: ["Users"],
                    summary: "Admin creates a new user",
                    security: [{ bearerAuth: [] }],
                    requestBody: {
                        required: true,
                        content: { "application/json": { schema: { $ref: "#/components/schemas/CreateUserBody" } } }
                    },
                    responses: {
                        201: { description: "User created", content: { "application/json": { schema: { type: "object", properties: { success: { type: "boolean" }, data: { $ref: "#/components/schemas/User" } } } } } },
                        400: { $ref: "#/components/responses/ValidationError" },
                        401: { $ref: "#/components/responses/Unauthorized" },
                        403: { $ref: "#/components/responses/Forbidden" },
                        409: { description: "Email already exists", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } }
                    }
                },
                get: {
                    tags: ["Users"],
                    summary: "List all active users (viewer+)",
                    security: [{ bearerAuth: [] }],
                    responses: {
                        200: { description: "List of users", content: { "application/json": { schema: { type: "object", properties: { success: { type: "boolean" }, data: { type: "array", items: { $ref: "#/components/schemas/User" } } } } } } },
                        401: { $ref: "#/components/responses/Unauthorized" },
                        403: { $ref: "#/components/responses/Forbidden" }
                    }
                }
            },
            "/api/users/{id}": {
                delete: {
                    tags: ["Users"],
                    summary: "Soft-delete a user — sets active to false (admin only)",
                    security: [{ bearerAuth: [] }],
                    parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" }, description: "User MongoDB ID" }],
                    responses: {
                        200: { description: "User deactivated", content: { "application/json": { schema: { $ref: "#/components/schemas/SuccessMessage" } } } },
                        400: { description: "Cannot deactivate own account", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
                        401: { $ref: "#/components/responses/Unauthorized" },
                        403: { $ref: "#/components/responses/Forbidden" },
                        404: { $ref: "#/components/responses/NotFound" }
                    }
                }
            },
            // ── Records ───────────────────────────────────────────────
            "/api/records": {
                post: {
                    tags: ["Records"],
                    summary: "Create a financial record (analyst+)",
                    security: [{ bearerAuth: [] }],
                    requestBody: {
                        required: true,
                        content: { "application/json": { schema: { $ref: "#/components/schemas/CreateRecordBody" } } }
                    },
                    responses: {
                        201: { description: "Record created", content: { "application/json": { schema: { type: "object", properties: { success: { type: "boolean" }, data: { $ref: "#/components/schemas/Record" } } } } } },
                        400: { $ref: "#/components/responses/ValidationError" },
                        401: { $ref: "#/components/responses/Unauthorized" },
                        403: { $ref: "#/components/responses/Forbidden" }
                    }
                },
                get: {
                    tags: ["Records"],
                    summary: "Get all records with optional filters and pagination (viewer+)",
                    security: [{ bearerAuth: [] }],
                    parameters: [
                        { name: "type", in: "query", schema: { type: "string", enum: ["income", "expense"] }, description: "Filter by type" },
                        { name: "category", in: "query", schema: { type: "string" }, description: "Filter by category (case-insensitive)" },
                        { name: "from", in: "query", schema: { type: "string", format: "date" }, description: "Records on or after this date" },
                        { name: "to", in: "query", schema: { type: "string", format: "date" }, description: "Records on or before this date" },
                        { name: "page", in: "query", schema: { type: "integer", default: 1 }, description: "Page number" },
                        { name: "limit", in: "query", schema: { type: "integer", default: 20 }, description: "Results per page" }
                    ],
                    responses: {
                        200: { description: "Paginated records", content: { "application/json": { schema: { $ref: "#/components/schemas/RecordsResponse" } } } },
                        401: { $ref: "#/components/responses/Unauthorized" },
                        403: { $ref: "#/components/responses/Forbidden" }
                    }
                }
            },
            "/api/records/{id}": {
                get: {
                    tags: ["Records"],
                    summary: "Get a single record by ID (viewer+)",
                    security: [{ bearerAuth: [] }],
                    parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" }, description: "Record MongoDB ID" }],
                    responses: {
                        200: { description: "Record data", content: { "application/json": { schema: { type: "object", properties: { success: { type: "boolean" }, data: { $ref: "#/components/schemas/Record" } } } } } },
                        401: { $ref: "#/components/responses/Unauthorized" },
                        403: { $ref: "#/components/responses/Forbidden" },
                        404: { $ref: "#/components/responses/NotFound" }
                    }
                },
                put: {
                    tags: ["Records"],
                    summary: "Update a record by ID (admin only)",
                    security: [{ bearerAuth: [] }],
                    parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" }, description: "Record MongoDB ID" }],
                    requestBody: {
                        required: true,
                        content: { "application/json": { schema: { $ref: "#/components/schemas/UpdateRecordBody" } } }
                    },
                    responses: {
                        200: { description: "Record updated", content: { "application/json": { schema: { type: "object", properties: { success: { type: "boolean" }, data: { $ref: "#/components/schemas/Record" } } } } } },
                        400: { $ref: "#/components/responses/ValidationError" },
                        401: { $ref: "#/components/responses/Unauthorized" },
                        403: { $ref: "#/components/responses/Forbidden" },
                        404: { $ref: "#/components/responses/NotFound" }
                    }
                },
                delete: {
                    tags: ["Records"],
                    summary: "Delete a record by ID (admin only)",
                    security: [{ bearerAuth: [] }],
                    parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" }, description: "Record MongoDB ID" }],
                    responses: {
                        200: { description: "Record deleted", content: { "application/json": { schema: { $ref: "#/components/schemas/SuccessMessage" } } } },
                        401: { $ref: "#/components/responses/Unauthorized" },
                        403: { $ref: "#/components/responses/Forbidden" },
                        404: { $ref: "#/components/responses/NotFound" }
                    }
                }
            },
            // ── Dashboard ─────────────────────────────────────────────
            "/api/dashboard": {
                get: {
                    tags: ["Dashboard"],
                    summary: "Get financial summary with optional date range (analyst+)",
                    security: [{ bearerAuth: [] }],
                    parameters: [
                        { name: "from", in: "query", schema: { type: "string", format: "date" }, description: "Summarise from this date" },
                        { name: "to", in: "query", schema: { type: "string", format: "date" }, description: "Summarise up to this date" }
                    ],
                    responses: {
                        200: { description: "Financial summary", content: { "application/json": { schema: { $ref: "#/components/schemas/DashboardResponse" } } } },
                        401: { $ref: "#/components/responses/Unauthorized" },
                        403: { $ref: "#/components/responses/Forbidden" }
                    }
                }
            }
        }
    },
    apis: []
};

module.exports = swaggerJsdoc(options);
