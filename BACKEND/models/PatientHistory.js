const mongoose = require("mongoose");

const medicationSchema = new mongoose.Schema(
  {
    medicineName: {
      type: String,
      required: true,
      trim: true,
    },
    dosage: {
      type: String,
      trim: true,
      default: "",
    },
    frequency: {
      type: String,
      trim: true,
      default: "",
    },
    duration: {
      type: String,
      trim: true,
      default: "",
    },
    instructions: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false }
);

const vitalsSchema = new mongoose.Schema(
  {
    bloodPressure: {
      type: String,
      trim: true,
      default: "",
    },
    heartRate: {
      type: Number,
      default: null,
    },
    temperature: {
      type: Number,
      default: null,
    },
    respiratoryRate: {
      type: Number,
      default: null,
    },
    spO2: {
      type: Number,
      default: null,
    },
    weight: {
      type: Number,
      default: null,
    },
    height: {
      type: Number,
      default: null,
    },
  },
  { _id: false }
);

const patientHistorySchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      default: null,
    },
    recordDate: {
      type: Date,
      default: Date.now,
      required: true,
    },
    recordType: {
      type: String,
      enum: [
        "Consultation",
        "Diagnosis",
        "Prescription",
        "Lab Test",
        "Surgery / Procedure",
        "Vital Signs",
        "Discharge Summary",
        "Follow-up",
      ],
      default: "Consultation",
    },
    diagnosis: {
      type: String,
      required: true,
      trim: true,
    },
    symptoms: {
      type: [String],
      default: [],
    },
    treatmentNotes: {
      type: String,
      trim: true,
      default: "",
    },
    vitals: {
      type: vitalsSchema,
      default: () => ({}),
    },
    medications: {
      type: [medicationSchema],
      default: [],
    },
    allergies: {
      type: [String],
      default: [],
    },
    labResults: {
      type: String,
      trim: true,
      default: "",
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["Active", "Under Observation", "Resolved", "Chronic"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("PatientHistory", patientHistorySchema);
