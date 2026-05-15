const { UniqueIdentifier } = require("mssql");
const { poolPromise, sql } = require("../config/db");
const { generateOTP } = require("../services/otpService");

// 🔥 In-memory store
const otpStore = {}; 
// Format:
// {
//   "9876543210": { otp: "123456", expiresAt: Date }
// }


// 📌 SEND OTP
exports.sendOtp = async (req, res) => {
  console.log("🚀 sendOtp function STARTED!");
  try {
    const { mobile_no } = req.body;

    if (!mobile_no) {
      return res.status(400).send("Mobile number required");
    }

    if (isNaN(Number(mobile_no))) {
  return res.status(400).send("Invalid mobile number ❌");
}

    const otp = generateOTP();

    const expiryMinutes = parseInt(process.env.OTP_EXPIRY) || 5;
    const expiresAt = new Date(Date.now() + expiryMinutes * 60000);

    // ✅ Store in memory
    otpStore[mobile_no] = {
      otp,
      expiresAt
    };

    // 🔥 CLEAR OTP LOGGING FOR TERMINAL
    console.log('\n=====================================');
    console.log('🔥🔥🔥 OTP GENERATED SUCCESSFULLY 🔥🔥🔥');
    console.log(`📱 Mobile Number: ${mobile_no}`);
    console.log(`🔐 OTP Code: ${otp}`);
    console.log(`⏰ Expires At: ${expiresAt.toLocaleString()}`);
    console.log('=====================================\n');

    res.send({
      message: "OTP sent successfully ✅",
      // ⚠️ DEVELOPMENT ONLY - Remove in production!
      otp: otp,
      mobile: mobile_no
    });

  } catch (err) {
    res.status(500).send(err.message);
  }
};


// 📌 VERIFY OTP + INSERT MOBILE
exports.verifyOtp = async (req, res) => {
  try {
    const { mobile_no, otp } = req.body;

    const storedData = otpStore[mobile_no];

    // ❌ No OTP found
    if (!storedData) {
      return res.status(400).send("OTP not found ❌");
    }

    // ❌ Expired
    if (new Date() > storedData.expiresAt) {
      delete otpStore[mobile_no];
      return res.status(400).send("OTP expired ⏰");
    }

    // ❌ Wrong OTP
    if (storedData.otp !== otp) {
      return res.status(400).send("Invalid OTP ❌");
    }

    // ✅ OTP correct → remove from memory
    delete otpStore[mobile_no];

    const pool = await poolPromise;

    // ✅ CHECK DUPLICATE
    const checkMobile = await pool.request()
      .input("mobile_no", sql.VarChar(15), mobile_no)
      .query(`
        SELECT * FROM appointmentbooking.hospital
        WHERE mobile_no = @mobile_no
      `);

    if (checkMobile.recordset.length > 0) {
      return res.send({
        message: "Login successful ✅ (Existing User)",
        hospital_id: checkMobile.recordset[0].hospital_id
      });
    }

    // ✅ INSERT NEW MOBILE
    const result = await pool.request()
      .input("mobile_no", sql.BigInt, mobile_no)
      .query(`
        INSERT INTO appointmentbooking.hospital (mobile_no)
        OUTPUT INSERTED.hospital_id
        VALUES (@mobile_no)
      `);
        
      res.send({
  message: "Signup successful & Logged in ✅",
  hospital_id: result.recordset[0].hospital_id
});

    res.send({
      message: "Signup successful & Logged in ✅"
    });

  } catch (err) {
    res.status(500).send(err.message);
  }
};