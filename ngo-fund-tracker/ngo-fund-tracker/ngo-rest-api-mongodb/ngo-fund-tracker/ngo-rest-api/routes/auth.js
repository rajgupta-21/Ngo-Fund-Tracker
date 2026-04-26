const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { protect, generateToken } = require("../middleware/auth");

// POST /api/auth/register — create user account
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, walletAddress, role } = req.body;

    if (!name || !email || !password || !walletAddress) {
      return res.status(400).json({ success: false, error: "All fields are required." });
    }

    const existingEmail  = await User.findOne({ email });
    const existingWallet = await User.findOne({ walletAddress: walletAddress.toLowerCase() });

    if (existingEmail)  return res.status(400).json({ success: false, error: "Email already registered." });
    if (existingWallet) return res.status(400).json({ success: false, error: "Wallet already registered." });

    const user = await User.create({
      name,
      email,
      password,
      walletAddress: walletAddress.toLowerCase(),
      role: role || "donor",
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        walletAddress: user.walletAddress,
        role: user.role,
        token,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/auth/login — login with email + password
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, error: "Email and password required." });

    const user = await User.findOne({ email }).select("+password");
    if (!user) return res.status(401).json({ success: false, error: "Invalid credentials." });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(401).json({ success: false, error: "Invalid credentials." });

    const token = generateToken(user._id);

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        walletAddress: user.walletAddress,
        role: user.role,
        avatar: user.avatar,
        token,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/auth/login-wallet — login with wallet address (no password)
router.post("/login-wallet", async (req, res) => {
  try {
    const { walletAddress } = req.body;
    if (!walletAddress) return res.status(400).json({ success: false, error: "Wallet address required." });

    const user = await User.findOne({ walletAddress: walletAddress.toLowerCase() });
    if (!user) return res.status(404).json({ success: false, error: "No account found for this wallet. Please register first." });

    const token = generateToken(user._id);
    res.json({ success: true, data: { ...user.toObject(), token } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/auth/me — get current logged in user
router.get("/me", protect, async (req, res) => {
  res.json({ success: true, data: req.user });
});

// PUT /api/auth/update-profile — update user profile
router.put("/update-profile", protect, async (req, res) => {
  try {
    const { name, bio, phone, location, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, bio, phone, location, avatar },
      { new: true, runValidators: true }
    );
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
