const { poolPromise, sql } = require("../config/db");

// ✅ CREATE DOCTOR (NEW DOCTOR REGISTRATION)
exports.createDoctor = async (req, res) => {
  try {
    const {
      hospital_id,
      doctor_name,
      mobile_no,
      email,
      consultation_fee,
      doctor_registration_number,
      qualification_certificate
    } = req.body;

    if (!hospital_id || !doctor_name || !email || !doctor_registration_number) {
      return res.status(400).json({ 
        success: false,
        message: "Required fields missing (hospital_id, doctor_name, email, doctor_registration_number) ❌" 
      });
    }

    const pool = await poolPromise;

    // Check if doctor already exists with same email or doctor_registration_number
    const checkResult = await pool.request()
      .input("email", sql.VarChar, email)
      .input("doctor_registration_number", sql.VarChar, doctor_registration_number)
      .query(`
        SELECT doctor_id, hospital_id FROM appointmentbooking.doctor 
        WHERE email = @email OR doctor_registration_number = @doctor_registration_number
      `);

    if (checkResult.recordset.length > 0) {
      return res.status(409).json({ 
        success: false,
        message: "Doctor with this email or registration number already exists ❌" 
      });
    }

    // Insert new doctor
    const insertResult = await pool.request()
      .input("hospital_id", sql.VarChar, hospital_id)
      .input("doctor_name", sql.VarChar, doctor_name)
      .input("mobile_no", sql.BigInt, mobile_no || null)
      .input("email", sql.VarChar, email)
      .input("consultation_fee", sql.Int, consultation_fee || 0)
      .input("doctor_registration_number", sql.VarChar, doctor_registration_number)
      .input("qualification_certificate", sql.VarChar, qualification_certificate || null)
      .query(`
        INSERT INTO appointmentbooking.doctor
        (hospital_id, doctor_name, mobile_no, email, consultation_fee, doctor_registration_number, qualification_certificate)
        VALUES
        (@hospital_id, @doctor_name, @mobile_no, @email, @consultation_fee, @doctor_registration_number, @qualification_certificate);
        SELECT SCOPE_IDENTITY() as doctor_id
      `);

    const doctor_id = insertResult.recordset[0].doctor_id;

    res.status(201).json({
      success: true,
      message: "Doctor registered successfully ✅",
      doctor_id: doctor_id,
      hospital_id: hospital_id
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ 
      success: false,
      message: err.message 
    });
  }
};

// ✅ DOCTOR LOGIN (EXISTING DOCTOR LOGIN)
exports.doctorLogin = async (req, res) => {
  try {
    const { email, doctor_registration_number, hospital_id } = req.body;

    if (!email || !doctor_registration_number) {
      return res.status(400).json({ 
        success: false,
        message: "Email and registration number required ❌" 
      });
    }

    const pool = await poolPromise;

    // Fetch doctor by email and doctor_registration_number
    const result = await pool.request()
      .input("email", sql.VarChar, email)
      .input("doctor_registration_number", sql.VarChar, doctor_registration_number)
      .query(`
        SELECT 
          doctor_id,
          hospital_id,
          doctor_name,
          mobile_no,
          email,
          consultation_fee,
          doctor_registration_number,
          qualification_certificate,
          created_at
        FROM appointmentbooking.doctor
        WHERE email = @email AND doctor_registration_number = @doctor_registration_number
      `);

    if (result.recordset.length === 0) {
      return res.status(401).json({ 
        success: false,
        message: "Invalid email or registration number ❌" 
      });
    }

    const doctor = result.recordset[0];

    // If hospital_id is provided, check if doctor belongs to that hospital
    if (hospital_id && doctor.hospital_id !== hospital_id) {
      return res.status(403).json({ 
        success: false,
        message: "Doctor does not belong to this hospital ❌" 
      });
    }

    res.status(200).json({
      success: true,
      message: "Doctor login successful ✅",
      doctor_id: doctor.doctor_id,
      hospital_id: doctor.hospital_id,
      doctor_name: doctor.doctor_name,
      email: doctor.email,
      mobile_no: doctor.mobile_no,
      consultation_fee: doctor.consultation_fee,
      doctor_registration_number: doctor.doctor_registration_number,
      qualification_certificate: doctor.qualification_certificate
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ 
      success: false,
      message: err.message 
    });
  }
};

// ✅ GET SINGLE DOCTOR BY HOSPITAL ID (ONLY ONE)
exports.getSingleDoctorByHospital = async (req, res) => {
  try {
    const { hospital_id } = req.params;

    const pool = await poolPromise;

    const result = await pool.request()
      .input("hospital_id", sql.VarChar, hospital_id)
      .query(`
        SELECT TOP 1 *
        FROM appointmentbooking.doctor
        WHERE hospital_id = @hospital_id
        ORDER BY created_at DESC
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No doctor found ❌"
      });
    }

    res.status(200).json({
      success: true,
      doctor: result.recordset[0]
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// ✅ GET DOCTOR BY ID
exports.getDoctorById = async (req, res) => {
  try {
    const { doctor_id } = req.params;

    const pool = await poolPromise;

    const result = await pool.request()
      .input("doctor_id", sql.Int, doctor_id)
      .query(`
        SELECT *
        FROM appointmentbooking.doctor
        WHERE doctor_id = @doctor_id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found ❌"
      });
    }

    res.status(200).json({
      success: true,
      doctor: result.recordset[0]
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// ✅ GET ALL DOCTORS BY HOSPITAL ID
exports.getDoctorsByHospitalId = async (req, res) => {
  try {
    const { hospital_id } = req.params;

    const pool = await poolPromise;

    const result = await pool.request()
      .input("hospital_id", sql.VarChar, hospital_id)
      .query(`
        SELECT *
        FROM appointmentbooking.doctor
        WHERE hospital_id = @hospital_id
        ORDER BY created_at DESC
      `);

    res.status(200).json({
      success: true,
      doctors: result.recordset
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};