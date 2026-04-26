const mongoose = require("mongoose");

const NGOProfileSchema = new mongoose.Schema({
  // Link to blockchain identity
  walletAddress: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },

  // Linked user account
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  // Basic info (mirrors blockchain but more detail)
  name: {
    type: String,
    required: true,
    trim: true,
  },
  tagline: {
    type: String,
    maxlength: 150,
    default: "",
  },
  description: {
    type: String,
    maxlength: 2000,
    default: "",
  },
  category: {
    type: String,
    enum: ["Education", "Health", "Environment", "Relief", "Women Empowerment", "Child Welfare", "Animal Welfare", "Other"],
    default: "Other",
  },

  // Media
  logo: {
    type: String,
    default: "",
  },
  coverImage: {
    type: String,
    default: "",
  },

  // Contact details
  email: {
    type: String,
    default: "",
  },
  phone: {
    type: String,
    default: "",
  },
  website: {
    type: String,
    default: "",
  },

  // Address
  address: {
    street: { type: String, default: "" },
    city:   { type: String, default: "" },
    state:  { type: String, default: "" },
    country:{ type: String, default: "India" },
    pincode:{ type: String, default: "" },
  },

  // Social media
  social: {
    twitter:   { type: String, default: "" },
    facebook:  { type: String, default: "" },
    instagram: { type: String, default: "" },
    linkedin:  { type: String, default: "" },
  },

  // Registration details
  registrationNumber: {
    type: String,
    default: "",
  },
  establishedYear: {
    type: Number,
    default: null,
  },
  documents: [{
    name:    { type: String },
    fileUrl: { type: String },
    uploadedAt: { type: Date, default: Date.now },
  }],

  // Stats (synced from blockchain)
  totalReceived: { type: String, default: "0" },
  totalSpent:    { type: String, default: "0" },
  donorCount:    { type: Number, default: 0 },

  // Verification
  isVerified: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },

}, { timestamps: true });

module.exports = mongoose.model("NGOProfile", NGOProfileSchema);
