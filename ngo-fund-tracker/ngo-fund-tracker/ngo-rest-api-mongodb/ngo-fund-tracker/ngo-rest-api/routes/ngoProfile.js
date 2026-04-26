const express = require("express");
const router = express.Router();
const NGOProfile = require("../models/NGOProfile");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

// GET /api/ngo-profiles — get all NGO profiles
router.get("/", async (req, res) => {
  try {
    const { category, search } = req.query;
    const query = { isActive: true };

    if (category) query.category = category;
    if (search) query.name = { $regex: search, $options: "i" };

    const profiles = await NGOProfile.find(query)
      .populate("owner", "name email avatar")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: profiles.length, data: profiles });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/ngo-profiles/:walletAddress — get single NGO profile
router.get("/:walletAddress", async (req, res) => {
  try {
    const profile = await NGOProfile.findOne({
      walletAddress: req.params.walletAddress.toLowerCase(),
    }).populate("owner", "name email avatar");

    if (!profile)
      return res
        .status(404)
        .json({ success: false, error: "NGO profile not found." });
    res.json({ success: true, data: profile });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/ngo-profiles — create NGO profile (requires auth)
router.post("/", protect, async (req, res) => {
  try {
    const {
      walletAddress,
      name,
      tagline,
      description,
      category,
      logo,
      coverImage,
      email,
      phone,
      website,
      address,
      social,
      registrationNumber,
      establishedYear,
    } = req.body;

    // Check if profile already exists
    const existing = await NGOProfile.findOne({
      walletAddress: walletAddress.toLowerCase(),
    });
    if (existing)
      return res
        .status(400)
        .json({
          success: false,
          error: "NGO profile already exists for this wallet.",
        });

    const profile = await NGOProfile.create({
      walletAddress: walletAddress.toLowerCase(),
      owner: req.user._id,
      name,
      tagline,
      description,
      category,
      logo,
      coverImage,
      email,
      phone,
      website,
      address,
      social,
      registrationNumber,
      establishedYear,
    });

    // Update user role to ngo_admin
    await User.findByIdAndUpdate(
      req.user._id,
      { role: "ngo_admin" },
      { new: true },
    );

    res.status(201).json({ success: true, data: profile });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/ngo-profiles/:walletAddress — update NGO profile
router.put("/:walletAddress", protect, async (req, res) => {
  try {
    const profile = await NGOProfile.findOne({
      walletAddress: req.params.walletAddress.toLowerCase(),
      owner: req.user._id,
    });

    if (!profile)
      return res
        .status(404)
        .json({
          success: false,
          error: "Profile not found or not authorised.",
        });

    const updated = await NGOProfile.findByIdAndUpdate(profile._id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/ngo-profiles/:walletAddress/sync — sync stats from blockchain
router.put("/:walletAddress/sync", async (req, res) => {
  try {
    const { totalReceived, totalSpent, donorCount } = req.body;
    const profile = await NGOProfile.findOneAndUpdate(
      { walletAddress: req.params.walletAddress.toLowerCase() },
      { totalReceived, totalSpent, donorCount },
      { new: true },
    );
    if (!profile)
      return res
        .status(404)
        .json({ success: false, error: "Profile not found." });
    res.json({ success: true, data: profile });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
