const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "ngo-tracker-secret-key-change-in-production";

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }
  if (!token) return res.status(401).json({ success: false, error: "Not authorised. Please login." });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = await User.findById(decoded.id);
    if (!req.user) return res.status(401).json({ success: false, error: "User not found." });
    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: "Invalid token." });
  }
};

const generateToken = (id) => jwt.sign({ id }, JWT_SECRET, { expiresIn: "7d" });

module.exports = { protect, generateToken };
