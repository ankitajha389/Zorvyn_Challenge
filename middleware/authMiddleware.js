const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { ROLE_LEVELS } = require("../constants/roles");
const { error } = require("../utils/response");
const asyncHandler = require("../utils/asyncHandler");

const protect = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return error(res, "No token provided", 401);
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-refreshToken");
    if (!user || !user.active) {
        return error(res, "User not found or inactive", 401);
    }

    req.user = user;
    next();
});

const authorize = (...requiredRoles) => {
    return (req, res, next) => {
        const userLevel = ROLE_LEVELS[req.user.role];
        const requiredLevel = Math.min(...requiredRoles.map((r) => ROLE_LEVELS[r]));

        if (userLevel < requiredLevel) {
            return error(res, "Access denied: insufficient permissions", 403);
        }
        next();
    };
};

module.exports = { protect, authorize };
