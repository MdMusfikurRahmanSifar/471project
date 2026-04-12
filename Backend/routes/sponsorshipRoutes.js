const express = require("express");
const router = express.Router();
const Sponsorship = require("../models/Sponsorship");

// Create sponsorship
router.post("/", async (req, res) => {
  const data = await Sponsorship.create(req.body);
  res.json(data);
});

// Get all
router.get("/", async (req, res) => {
  const data = await Sponsorship.find()
    .populate("eventId")
    .populate("companyId");
  res.json(data);
});

// Update sponsorship status
router.patch("/:id", async (req, res) => {
  try {
    const { status } = req.body;

    if (!["pending", "approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid sponsorship status" });
    }

    const data = await Sponsorship.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate("eventId")
      .populate("companyId");

    if (!data) {
      return res.status(404).json({ message: "Sponsorship not found" });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Failed to update sponsorship", error: error.message });
  }
});

module.exports = router;
