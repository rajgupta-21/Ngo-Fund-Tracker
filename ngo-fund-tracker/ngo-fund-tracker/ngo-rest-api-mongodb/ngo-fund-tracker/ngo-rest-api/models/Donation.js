const mongoose = require("mongoose");

// Mirror of blockchain donation — cached in MongoDB for fast queries
const DonationSchema = new mongoose.Schema({
  // Blockchain data
  blockchainId:  { type: String, required: true, unique: true },
  txHash:        { type: String, default: "" },
  donorAddress:  { type: String, required: true, lowercase: true },
  ngoAddress:    { type: String, required: true, lowercase: true },
  amount:        { type: String, required: true }, // in ETH
  message:       { type: String, default: "" },
  blockTimestamp:{ type: Date, required: true },

  // MongoDB references
  donor:      { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  ngoProfile: { type: mongoose.Schema.Types.ObjectId, ref: "NGOProfile" },

}, { timestamps: true });

module.exports = mongoose.model("Donation", DonationSchema);
