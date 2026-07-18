const Bed = require("../models/Bed");

const createBed = async (req, res) => {
  try {
    const bed = await Bed.create(req.body);
    res.status(201).json(bed);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Bed number already exists" });
    }

    res.status(500).json({ message: error.message });
  }
};

const getAllBeds = async (req, res) => {
  try {
    const { status, type, ward, q } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (type) filter.type = type;
    if (ward) filter.ward = { $regex: ward, $options: "i" };

    if (q) {
      filter.$or = [
        { bedNumber: { $regex: q, $options: "i" } },
        { ward: { $regex: q, $options: "i" } },
        { notes: { $regex: q, $options: "i" } },
      ];
    }

    const beds = await Bed.find(filter)
      .populate("patient", "name disease")
      .populate("doctor", "name specialization");

    res.status(200).json(beds);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBedById = async (req, res) => {
  try {
    const bed = await Bed.findById(req.params.id)
      .populate("patient", "name disease phone")
      .populate("doctor", "name specialization phone");

    if (!bed) {
      return res.status(404).json({ message: "Bed not found" });
    }

    res.status(200).json(bed);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateBed = async (req, res) => {
  try {
    const bed = await Bed.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!bed) {
      return res.status(404).json({ message: "Bed not found" });
    }

    res.status(200).json(bed);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Bed number already exists" });
    }

    res.status(500).json({ message: error.message });
  }
};

const deleteBed = async (req, res) => {
  try {
    const bed = await Bed.findByIdAndDelete(req.params.id);

    if (!bed) {
      return res.status(404).json({ message: "Bed not found" });
    }

    res.status(200).json({ message: "Bed deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const assignBedToPatient = async (req, res) => {
  try {
    const { patientId, doctorId } = req.body;
    const bed = await Bed.findById(req.params.id);

    if (!bed) {
      return res.status(404).json({ message: "Bed not found" });
    }

    const updateData = {
      patient: patientId || null,
      doctor: doctorId || null,
      status: patientId ? "Occupied" : "Available",
    };

    const updatedBed = await Bed.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate("patient", "name disease")
      .populate("doctor", "name specialization");

    res.status(200).json(updatedBed);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAvailableBeds = async (req, res) => {
  try {
    const beds = await Bed.find({ status: "Available" })
      .populate("patient", "name disease")
      .populate("doctor", "name specialization");

    res.status(200).json(beds);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBedsByWard = async (req, res) => {
  try {
    const beds = await Bed.find({
      ward: { $regex: req.params.ward, $options: "i" },
    })
      .populate("patient", "name disease")
      .populate("doctor", "name specialization");

    res.status(200).json(beds);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOccupiedBeds = async (req, res) => {
  try {
    const beds = await Bed.find({ status: "Occupied" })
      .populate("patient", "name disease")
      .populate("doctor", "name specialization");

    res.status(200).json(beds);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createBed,
  getAllBeds,
  getBedById,
  updateBed,
  deleteBed,
  assignBedToPatient,
  getAvailableBeds,
  getBedsByWard,
  getOccupiedBeds,
};
