const mongoose = require("mongoose");

const companySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true
  },
  companyName: {
    type: String,
    required: true
  },
  industry: String,
  budget: Number
}, { timestamps: true });

module.exports = mongoose.model("Company", companySchema);
