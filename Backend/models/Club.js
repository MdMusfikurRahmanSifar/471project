const mongoose = require("mongoose");

const clubSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true
  },
  clubName: {
    type: String,
    required: true
  },
  location: String,
  description: String,
  portfolio: [
    {
      eventTitle: String,
      audience: Number
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model("Club", clubSchema);
