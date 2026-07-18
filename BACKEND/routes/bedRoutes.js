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

const router = express.Router();

router.post("/", createBed);
router.get("/", getAllBeds);
router.get("/available", getAvailableBeds);
router.get("/occupied", getOccupiedBeds);
router.get("/ward/:ward", getBedsByWard);
router.get("/:id", getBedById);
router.put("/:id", updateBed);
router.delete("/:id", deleteBed);
router.patch("/:id/assign", assignBedToPatient);

module.exports = router;
