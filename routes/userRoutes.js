const express = require("express");
const router = express.Router();
const controller = require("../controllers/userController");
const { protect, authorize } = require("../middleware/authMiddleware");
const { validate, registerSchema, loginSchema, createUserSchema,
        changePasswordSchema, forgotPasswordSchema, resetPasswordSchema, updateMeSchema } = require("../utils/validate");

// Public
router.post("/register", validate(registerSchema), controller.register);
router.post("/login", validate(loginSchema), controller.login);
router.post("/refresh", controller.refresh);
router.post("/forgot-password", validate(forgotPasswordSchema), controller.forgotPassword);
router.post("/reset-password/:token", validate(resetPasswordSchema), controller.resetPassword);

// Protected — own profile
router.get("/me", protect, controller.getMe);
router.put("/me", protect, validate(updateMeSchema), controller.updateMe);
router.put("/change-password", protect, validate(changePasswordSchema), controller.changePassword);
router.post("/logout", protect, controller.logout);

// Admin only
router.post("/", protect, authorize("admin"), validate(createUserSchema), controller.createUser);
router.get("/", protect, authorize("viewer"), controller.getUsers);
router.delete("/:id", protect, authorize("admin"), controller.deleteUser);

module.exports = router;
