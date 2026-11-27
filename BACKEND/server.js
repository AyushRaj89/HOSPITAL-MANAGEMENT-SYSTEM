const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Server running");
});

const patientRoutes = require("./routes/patientRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const bedRoutes = require("./routes/bedRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const patientHistoryRoutes = require("./routes/patientHistoryRoutes");
const authRoutes = require("./routes/authRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/beds", bedRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/patient-histories", patientHistoryRoutes);
app.use("/api/patient-history", patientHistoryRoutes);

app.listen(process.env.PORT, () => {
  console.log("Server running");
});
