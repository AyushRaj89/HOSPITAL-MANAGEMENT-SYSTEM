const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authenticateToken = async (req, res, next) => {
  try {
    let token = null;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        message: "Authentication required. Please provide a valid Bearer token.",
      });
    }

    const secret =
      process.env.JWT_SECRET || "medflow_hms_jwt_secret_key_super_secure_2026";
    const decoded = jwt.verify(token, secret);

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "Invalid token: user not found." });
    }

    if (user.status !== "active") {
      return res
        .status(403)
        .json({ message: "Account is inactive. Please contact your administrator." });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired. Please log in again." });
    }
    return res.status(401).json({ message: "Authentication failed. Invalid token." });
  }
};

module.exports = authenticateToken;
