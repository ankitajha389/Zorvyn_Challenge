const { error } = require("../utils/response");

const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal server error";

    // Mongoose duplicate key
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
        statusCode = 409;
    }

    // Mongoose validation error
    if (err.name === "ValidationError") {
        message = Object.values(err.errors).map((e) => e.message).join(", ");
        statusCode = 400;
    }

    // Mongoose bad ObjectId
    if (err.name === "CastError") {
        message = "Invalid resource ID";
        statusCode = 400;
    }

    // JWT errors
    if (err.name === "JsonWebTokenError") {
        message = "Invalid token";
        statusCode = 401;
    }

    if (err.name === "TokenExpiredError") {
        message = "Token expired";
        statusCode = 401;
    }

    if (process.env.NODE_ENV === "development") {
        console.error(`[${req.requestId}]`, err.stack);
    }

    res.status(statusCode).json({
        success: false,
        message,
        requestId: req.requestId
    });
};

module.exports = errorHandler;
