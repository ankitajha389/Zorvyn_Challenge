const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { success, error } = require("../utils/response");
const asyncHandler = require("../utils/asyncHandler");
const { ROLES } = require("../constants/roles");

const sendTokens = async (user, res, statusCode = 200) => {
    const accessToken = user.generateAccessToken();
    const rawRefreshToken = user.generateRefreshToken();

    // Store hashed refresh token — never store raw tokens in DB
    user.refreshToken = await bcrypt.hash(rawRefreshToken, 10);
    await user.save({ validateBeforeSave: false });

    res.cookie("refreshToken", rawRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    success(res, {
        accessToken,
        user: { id: user._id, name: user.name, email: user.email, role: user.role }
    }, statusCode);
};

exports.register = asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;
    const user = await User.create({ name, email, password, role });
    await sendTokens(user, res, 201);
});

exports.login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user || !user.active) return error(res, "Invalid credentials", 401);

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return error(res, "Invalid credentials", 401);

    await sendTokens(user, res);
});

exports.refresh = asyncHandler(async (req, res) => {
    const token = req.cookies?.refreshToken;
    if (!token) return error(res, "No refresh token", 401);

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select("+refreshToken");

    if (!user || !user.refreshToken || !user.active) {
        return error(res, "Invalid refresh token", 401);
    }

    // Compare raw cookie token against hashed DB value
    const isValid = await user.compareRefreshToken(token);
    if (!isValid) return error(res, "Invalid refresh token", 401);

    await sendTokens(user, res);
});

exports.logout = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(req.user.id, { refreshToken: null });
    res.clearCookie("refreshToken");
    success(res, { message: "Logged out successfully" });
});

// GET /api/users/me
exports.getMe = asyncHandler(async (req, res) => {
    success(res, req.user);
});

// PUT /api/users/me
exports.updateMe = asyncHandler(async (req, res) => {
    const { name, email } = req.body;
    const updated = await User.findByIdAndUpdate(
        req.user.id,
        { name, email },
        { new: true, runValidators: true }
    );
    success(res, updated);
});

// PUT /api/users/change-password
exports.changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id).select("+password");
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return error(res, "Current password is incorrect", 401);

    user.password = newPassword;
    await user.save();

    await sendTokens(user, res);
});

// POST /api/users/forgot-password
exports.forgotPassword = asyncHandler(async (req, res) => {
    const user = await User.findOne({ email: req.body.email });

    // Always respond 200 to prevent email enumeration
    if (!user || !user.active) {
        return success(res, { message: "If that email exists, a reset link has been sent" });
    }

    const resetToken = user.generatePasswordResetToken();
    await user.save({ validateBeforeSave: false });

    // In production, send this via email (e.g. SES, SendGrid)
    // For now, return the token in development only
    const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"}/reset-password/${resetToken}`;

    if (process.env.NODE_ENV === "development") {
        return success(res, { message: "Reset token generated", resetUrl });
    }

    success(res, { message: "If that email exists, a reset link has been sent" });
});

// POST /api/users/reset-password/:token
exports.resetPassword = asyncHandler(async (req, res) => {
    const hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex");

    const user = await User.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpires: { $gt: Date.now() }
    });

    if (!user) return error(res, "Invalid or expired reset token", 400);

    user.password = req.body.password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.refreshToken = null;
    await user.save();

    await sendTokens(user, res);
});

// Admin: POST /api/users
exports.createUser = asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;
    const user = await User.create({ name, email, password, role: role || ROLES.VIEWER });
    success(res, { id: user._id, name: user.name, email: user.email, role: user.role }, 201);
});

// Admin: GET /api/users
exports.getUsers = asyncHandler(async (req, res) => {
    const users = await User.find({ active: true });
    success(res, users);
});

// Admin: DELETE /api/users/:id  (soft delete)
exports.deleteUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return error(res, "User not found", 404);
    if (user._id.toString() === req.user.id) return error(res, "Cannot deactivate your own account", 400);

    user.active = false;
    user.refreshToken = null;
    await user.save({ validateBeforeSave: false });

    success(res, { message: "User deactivated successfully" });
});
