const express = require("express");
const {
  createPatientHistory,
  getPatientHistories,
  getPatientHistoryById,
  getHistoryByPatientId,
  updatePatientHistory,
  deletePatientHistory,
} = require("../controllers/patientHistoryController");
const authenticateToken = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

// Require authentication for all patient history routes
router.use(authenticateToken);

// Read patient histories: Admin, Doctor, Receptionist
router.get("/", authorizeRoles("admin", "doctor", "receptionist"), getPatientHistories);
router.get("/patient/:patientId", authorizeRoles("admin", "doctor", "receptionist"), getHistoryByPatientId);
router.get("/:id", authorizeRoles("admin", "doctor", "receptionist"), getPatientHistoryById);

// Clinical management (Create, Edit, Delete): Doctor and Admin only
router.post("/", authorizeRoles("admin", "doctor"), createPatientHistory);
router.put("/:id", authorizeRoles("admin", "doctor"), updatePatientHistory);
router.delete("/:id", authorizeRoles("admin", "doctor"), deletePatientHistory);

module.exports = router;
