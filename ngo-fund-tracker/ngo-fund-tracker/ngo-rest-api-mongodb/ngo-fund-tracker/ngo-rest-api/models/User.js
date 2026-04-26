const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema({
  // Blockchain identity
  walletAddress: {
    type: String,
    required: [true, "Wallet address is required"],
    unique: true,
    lowercase: true,
    trim: true,
  },

  // Basic profile
  name: {
    type: String,
    required: [true, "Name is required"],
    trim: true,
    maxlength: [100, "Name cannot exceed 100 characters"],
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
  },
  password: {
    type: String,
    required: [true, "Password is required"],
    minlength: [6, "Password must be at least 6 characters"],
    select: false, // never returned in queries by default
  },

  // Profile details
  avatar: {
    type: String,
    default: "",
  },
  bio: {
    type: String,
    maxlength: [300, "Bio cannot exceed 300 characters"],
    default: "",
  },
  phone: {
    type: String,
    default: "",
  },
  location: {
    type: String,
    default: "",
  },

  // Role
  role: {
    type: String,
    enum: ["donor", "ngo_admin", "admin"],
    default: "donor",
  },

  // Account status
  isVerified: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },

  // Donation stats (cached)
  totalDonated: {
    type: String,
    default: "0",
  },
  donationCount: {
    type: Number,
    default: 0,
  },

}, { timestamps: true });

// Hash password before saving
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to check password
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", UserSchema);
