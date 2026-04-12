const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Event = require("../models/Event");
const Sponsorship = require("../models/Sponsorship");

// ✅ ADD THIS ROUTE
router.get("/club/:clubId", async (req, res) => {
  try {
    const events = await Event.find({ clubId: req.params.clubId });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Failed to load club events", error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate("clubId");

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json(event);
  } catch (error) {
    res.status(500).json({ message: "Failed to load event", error: error.message });
  }
});

// existing routes (keep them)
router.post("/", async (req, res) => {
  try {
    const event = await Event.create(req.body);
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: "Failed to create event", error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid event id" });
    }

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    await Sponsorship.deleteMany({ eventId: id });
    await Event.deleteOne({ _id: id });

    res.json({ message: "Event deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete event", error: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const events = await Event.find().populate("clubId");
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Failed to load events", error: error.message });
  }
});

module.exports = router;
