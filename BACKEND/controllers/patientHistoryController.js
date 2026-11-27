const PatientHistory = require("../models/PatientHistory");

// Create a new patient history record
const createPatientHistory = async (req, res) => {
  try {
    const history = await PatientHistory.create(req.body);
    const populatedHistory = await PatientHistory.findById(history._id)
      .populate("patient", "name age gender disease phone address")
      .populate("doctor", "name specialization qualification phone email");

    res.status(201).json(populatedHistory);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all history records with optional filters (patient, doctor, recordType, status, search)
const getPatientHistories = async (req, res) => {
  try {
    const { patient, doctor, recordType, status, search } = req.query;
    const filter = {};

    if (patient) filter.patient = patient;
    if (doctor) filter.doctor = doctor;
    if (recordType && recordType !== "All") filter.recordType = recordType;
    if (status && status !== "All") filter.status = status;

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [
        { diagnosis: regex },
        { treatmentNotes: regex },
        { symptoms: { $in: [regex] } },
        { "medications.medicineName": regex },
      ];
    }

    const histories = await PatientHistory.find(filter)
      .populate("patient", "name age gender disease phone address")
      .populate("doctor", "name specialization qualification phone email")
      .sort({ recordDate: -1, createdAt: -1 });

    res.status(200).json(histories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single history record by ID
const getPatientHistoryById = async (req, res) => {
  try {
    const history = await PatientHistory.findById(req.params.id)
      .populate("patient", "name age gender disease phone address")
      .populate("doctor", "name specialization qualification phone email");

    if (!history) {
      return res.status(404).json({ message: "Patient history record not found" });
    }

    res.status(200).json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get timeline for a specific patient
const getHistoryByPatientId = async (req, res) => {
  try {
    const { patientId } = req.params;
    const histories = await PatientHistory.find({ patient: patientId })
      .populate("patient", "name age gender disease phone address")
      .populate("doctor", "name specialization qualification phone email")
      .sort({ recordDate: -1, createdAt: -1 });

    res.status(200).json(histories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update an existing history record
const updatePatientHistory = async (req, res) => {
  try {
    const history = await PatientHistory.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("patient", "name age gender disease phone address")
      .populate("doctor", "name specialization qualification phone email");

    if (!history) {
      return res.status(404).json({ message: "Patient history record not found" });
    }

    res.status(200).json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete a history record
const deletePatientHistory = async (req, res) => {
  try {
    const history = await PatientHistory.findByIdAndDelete(req.params.id);

    if (!history) {
      return res.status(404).json({ message: "Patient history record not found" });
    }

    res.status(200).json({ message: "Patient history record deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createPatientHistory,
  getPatientHistories,
  getPatientHistoryById,
  getHistoryByPatientId,
  updatePatientHistory,
  deletePatientHistory,
};
