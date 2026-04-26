const mongoose = require("mongoose");

const SpendSchema = new mongoose.Schema({
  // Blockchain data
  blockchainId:  { type: String, required: true, unique: true },
  txHash:        { type: String, default: "" },
  ngoAddress:    { type: String, required: true, lowercase: true },
  amount:        { type: String, required: true },
  description:   { type: String, required: true },
  category:      { type: String, required: true },
  blockTimestamp:{ type: Date, required: true },

  // MongoDB reference
  ngoProfile: { type: mongoose.Schema.Types.ObjectId, ref: "NGOProfile" },

}, { timestamps: true });

module.exports = mongoose.model("Spend", SpendSchema);
