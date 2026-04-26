const mongoose = require("mongoose");

const NGOSchema = new mongoose.Schema({
  address: { type: String, required: true, unique: true, lowercase: true },
  name: { type: String, required: true },
  description: { type: String, default: "" },
  totalReceived: { type: String, default: "0" },
  totalSpent: { type: String, default: "0" },
  balance: { type: String, default: "0" },
  registeredAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("NGO", NGOSchema);
