const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Doctor = require("../models/Doctor");

const generateToken = (user) => {
  const secret =
    process.env.JWT_SECRET || "medflow_hms_jwt_secret_key_super_secure_2026";
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
    },
    secret,
    { expiresIn: "7d" }
  );
};

// Login user
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide both email and password." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials. User not found." });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials. Password incorrect." });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        message: "Account is inactive. Please contact system administrator.",
      });
    }

    const token = generateToken(user);

    res.status(200).json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        doctorProfile: user.doctorProfile,
        phone: user.phone,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Register user (Admin or initial signup)
const register = async (req, res) => {
  try {
    const { name, email, password, role, doctorProfile, phone } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required." });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: "User with this email already exists." });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: role ? role.toLowerCase() : "receptionist",
      doctorProfile: doctorProfile || null,
      phone: phone || "",
    });

    const token = generateToken(user);

    res.status(201).json({
      message: "User registered successfully.",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        doctorProfile: user.doctorProfile,
        phone: user.phone,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get current user profile
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("doctorProfile");
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all users (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .populate("doctorProfile", "name specialization qualification phone")
      .sort({ createdAt: -1 });

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Seed demo users if not present
const seedDefaultUsers = async (req, res) => {
  try {
    const defaultAccounts = [
      {
        name: "Dr. Alexander Cross (Admin)",
        email: "admin@medflow.com",
        password: "AdminPassword123!",
        role: "admin",
        phone: "+1 555-0100",
      },
      {
        name: "Dr. Helen Carter",
        email: "doctor@medflow.com",
        password: "DoctorPassword123!",
        role: "doctor",
        phone: "+1 555-9876",
      },
      {
        name: "Clara Oswald (Front Desk)",
        email: "receptionist@medflow.com",
        password: "ReceptionPassword123!",
        role: "receptionist",
        phone: "+1 555-0155",
      },
    ];

    const results = [];

    for (const acc of defaultAccounts) {
      let user = await User.findOne({ email: acc.email });
      if (!user) {
        // If doctor, link to a doctor if one exists
        if (acc.role === "doctor") {
          const doc = await Doctor.findOne();
          if (doc) acc.doctorProfile = doc._id;
        }

        user = await User.create(acc);
        results.push({ email: user.email, role: user.role, status: "created" });
      } else {
        results.push({ email: user.email, role: user.role, status: "already_exists" });
      }
    }

    res.status(200).json({
      message: "Default accounts verified/created.",
      accounts: results,
      credentials: [
        { role: "admin", email: "admin@medflow.com", password: "AdminPassword123!" },
        { role: "doctor", email: "doctor@medflow.com", password: "DoctorPassword123!" },
        {
          role: "receptionist",
          email: "receptionist@medflow.com",
          password: "ReceptionPassword123!",
        },
      ],
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  login,
  register,
  getMe,
  getAllUsers,
  seedDefaultUsers,
};
