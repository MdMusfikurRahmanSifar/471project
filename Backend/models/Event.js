const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  clubId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Club"
  },
  title: String,
  description: String,
  date: Date,
  requiredAmount: Number,
  status: String
}, { timestamps: true });

module.exports = mongoose.model("Event", eventSchema);