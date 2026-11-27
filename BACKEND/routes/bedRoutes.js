const express = require("express");
const {
  createBed,
  getAllBeds,
  getBedById,
  updateBed,
  deleteBed,
  assignBedToPatient,
  getAvailableBeds,
  getBedsByWard,
  getOccupiedBeds,
} = require("../controllers/bedController");
const authenticateToken = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

// Require authentication for all bed routes
router.use(authenticateToken);

// View bed status: Admin, Doctor, Receptionist
router.get("/", authorizeRoles("admin", "doctor", "receptionist"), getAllBeds);
router.get("/available", authorizeRoles("admin", "doctor", "receptionist"), getAvailableBeds);
router.get("/occupied", authorizeRoles("admin", "doctor", "receptionist"), getOccupiedBeds);
router.get("/ward/:ward", authorizeRoles("admin", "doctor", "receptionist"), getBedsByWard);
router.get("/:id", authorizeRoles("admin", "doctor", "receptionist"), getBedById);

// Bed allocation / assignment: Receptionist, Doctor, Admin
router.patch("/:id/assign", authorizeRoles("admin", "receptionist", "doctor"), assignBedToPatient);

// Bed structural management (Create, Update, Delete): Admin only
router.post("/", authorizeRoles("admin"), createBed);
router.put("/:id", authorizeRoles("admin"), updateBed);
router.delete("/:id", authorizeRoles("admin"), deleteBed);

module.exports = router;
