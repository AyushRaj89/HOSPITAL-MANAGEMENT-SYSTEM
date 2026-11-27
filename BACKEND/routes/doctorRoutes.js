const express = require("express");
const {
  createDoctor,
  getAllDoctors,
  getDoctorById,
  updateDoctor,
  deleteDoctor,
  getDoctorAvailability,
  updateAvailability,
  searchDoctors,
} = require("../controllers/doctorController");
const authenticateToken = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

// Require authentication for all doctor routes
router.use(authenticateToken);

// Read doctor directory: Admin, Doctor, Receptionist
router.get("/", authorizeRoles("admin", "doctor", "receptionist"), getAllDoctors);
router.get("/search", authorizeRoles("admin", "doctor", "receptionist"), searchDoctors);
router.get("/availability/:id", authorizeRoles("admin", "doctor", "receptionist"), getDoctorAvailability);
router.get("/:id", authorizeRoles("admin", "doctor", "receptionist"), getDoctorById);

// Update shift availability: Doctor or Admin
router.patch("/availability/:id", authorizeRoles("admin", "doctor"), updateAvailability);

// Management (Create, Edit, Delete): Admin only
router.post("/", authorizeRoles("admin"), createDoctor);
router.put("/:id", authorizeRoles("admin"), updateDoctor);
router.delete("/:id", authorizeRoles("admin"), deleteDoctor);

module.exports = router;
