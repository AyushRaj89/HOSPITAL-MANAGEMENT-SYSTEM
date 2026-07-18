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

const router = express.Router();

router.post("/", createDoctor);

router.get("/", getAllDoctors);

router.get("/search", searchDoctors);

router.get("/availability/:id", getDoctorAvailability);

router.patch("/availability/:id", updateAvailability);

router.get("/:id", getDoctorById);

router.put("/:id", updateDoctor);

router.delete("/:id", deleteDoctor);

module.exports = router;
