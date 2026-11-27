const express = require("express");
const {
  login,
  register,
  getMe,
  getAllUsers,
  seedDefaultUsers,
} = require("../controllers/authController");
const authenticateToken = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

// Public routes
router.post("/login", login);
router.post("/seed-users", seedDefaultUsers);

// Protected self route
router.get("/me", authenticateToken, getMe);

// Admin-restricted routes
router.post("/register", authenticateToken, authorizeRoles("admin"), register);
router.get("/users", authenticateToken, authorizeRoles("admin"), getAllUsers);

module.exports = router;
