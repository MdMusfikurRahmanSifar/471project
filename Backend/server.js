const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();
const port = process.env.PORT || 1145;
const host = process.env.HOST || "0.0.0.0";

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/events", require("./routes/eventRoutes"));
app.use("/api/sponsorships", require("./routes/sponsorshipRoutes"));
app.use("/api/messages", require("./routes/messageRoutes"));
app.use("/api/clubs", require("./routes/clubRoutes"));
app.use("/api/companies", require("./routes/companyRoutes"));
app.use("/api/payments", require("./routes/paymentRoutes"));
app.use("/api/assistant", require("./routes/assistantRoutes"));

app.get("/", (req, res) => {
  res.json({
    message: "NeedSponsor backend is running",
    status: "ok"
  });
});

if (require.main === module) {
  app.listen(port, host, () => console.log(`Server running on ${host}:${port}`));
}

module.exports = app;
