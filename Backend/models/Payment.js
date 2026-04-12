const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  sponsorshipId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Sponsorship",
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  method: {
    type: String,
    default: "SSLCommerz"
  },
  status: {
    type: String,
    enum: ["pending", "completed", "failed", "cancelled"],
    default: "pending"
  },
  transactionId: {
    type: String
  },
  gatewayStatus: {
    type: String
  },
  valId: {
    type: String
  },
  bankTransactionId: {
    type: String
  },
  date: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model("Payment", paymentSchema);
