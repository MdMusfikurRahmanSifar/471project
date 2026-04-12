const express = require("express");
const router = express.Router();
const Club = require("../models/Club");

// Create club
router.post("/", async (req, res) => {
  const club = await Club.create(req.body);
  res.json(club);
});

// Get all clubs
router.get("/", async (req, res) => {
  const clubs = await Club.find().populate("userId");
  res.json(clubs);
});

module.exports = router;