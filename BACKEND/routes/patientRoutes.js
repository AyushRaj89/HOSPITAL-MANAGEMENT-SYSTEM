const express = require('express');
const {
  createPatient,
  getPatients,
  getPatient,
  updatePatient,
  deletePatient,
} = require('../controllers/patientController');
const authenticateToken = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// Require authentication for all patient routes
router.use(authenticateToken);

// Read routes: Admin, Doctor, Receptionist
router.get('/', authorizeRoles('admin', 'doctor', 'receptionist'), getPatients);
router.get('/:id', authorizeRoles('admin', 'doctor', 'receptionist'), getPatient);

// Create and Update: Admin, Receptionist, Doctor
router.post('/', authorizeRoles('admin', 'receptionist', 'doctor'), createPatient);
router.put('/:id', authorizeRoles('admin', 'receptionist', 'doctor'), updatePatient);

// Delete: Admin only
router.delete('/:id', authorizeRoles('admin'), deletePatient);

module.exports = router;
