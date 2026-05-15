const express = require("express");
const app = express();
const cors = require("cors");

require("dotenv").config();

// ✅ Import DB
const { poolPromise } = require("./config/db");

const PORT = process.env.PORT || 3000;

// Middleware (optional but useful)
app.use(express.json());
app.use(cors());

// 🔥 TEST ROUTE (moved to top)
app.post("/test-otp", (req, res) => {
  console.log("🔥 TEST OTP ROUTE HIT!");
  console.log("Body:", req.body);
  res.send({ message: "Test route works!" });
});


const otpRoutes = require("./routes/otp");

const hospitalRoutes = require("./routes/hospital");

const doctorRoutes = require("./routes/doctor");

const certificateRoutes = require("./routes/certificateroutes");


// ✅ THIS LINE IS VERY IMPORTANT
app.use("/api/otp", otpRoutes);

app.use("/api/hospital", hospitalRoutes);
// Test route
app.get("/", async (req, res) => {
  try {
    const pool = await poolPromise;

    // Simple DB check query
    const result = await pool.request().query("SELECT GETDATE() AS currentTime");

    res.send({
      message: "Server + DB Connected ✅",
      time: result.recordset[0].currentTime
    });

  } catch (err) {
    res.status(500).send("DB Error: " + err.message);
  }
});


app.use("/api/doctor", doctorRoutes);

// ✅ Start server only after DB is ready
poolPromise
  .then(() => {
    app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
  })
  .catch(err => {
    console.error("❌ Failed to start server due to DB error:", err);
  });

app.use("/api/certificate", certificateRoutes);

// serve uploaded files
app.use("/uploads", express.static("uploads"));
