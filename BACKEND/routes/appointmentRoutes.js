const express = require('express');
const {
  createAppointment,
  getAllAppointment,
  getAppointmentById,
  updateAppointment,
  cancelAppointment,
  completeAppointment,
  getAppointmentsByDoctor,
  getAppointmentsByPatient,
  getTodaysAppointments,
  deleteAppointment,
} = require('../controllers/appointmentController');
const authenticateToken = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// Require authentication for all appointment routes
router.use(authenticateToken);

// Read appointments: Admin, Doctor, Receptionist
router.get('/', authorizeRoles('admin', 'doctor', 'receptionist'), getAllAppointment);
router.get('/today', authorizeRoles('admin', 'doctor', 'receptionist'), getTodaysAppointments);
router.get('/doctor/:doctorId', authorizeRoles('admin', 'doctor', 'receptionist'), getAppointmentsByDoctor);
router.get('/patient/:patientId', authorizeRoles('admin', 'doctor', 'receptionist'), getAppointmentsByPatient);
router.get('/:id', authorizeRoles('admin', 'doctor', 'receptionist'), getAppointmentById);

// Schedule and update appointment: Admin, Receptionist, Doctor
router.post('/', authorizeRoles('admin', 'receptionist', 'doctor'), createAppointment);
router.put('/:id', authorizeRoles('admin', 'receptionist', 'doctor'), updateAppointment);
router.patch('/:id/cancel', authorizeRoles('admin', 'receptionist', 'doctor'), cancelAppointment);

// Complete clinical appointment: Doctor or Admin
router.patch('/:id/complete', authorizeRoles('admin', 'doctor'), completeAppointment);

// Delete appointment: Admin only
router.delete('/:id', authorizeRoles('admin'), deleteAppointment);

module.exports = router;
