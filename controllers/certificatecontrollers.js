const { poolPromise, sql } = require("../config/db");

exports.uploadCertificates = async (req, res) => {
  try {
    const { doctor_id } = req.body;

    const qualification = req.files["qualification"]?.[0]?.filename;
    const certificate = req.files["certificate"]?.[0]?.filename;

    if (!doctor_id) {
      return res.status(400).send("Doctor ID required");
    }

    if (!qualification || !certificate) {
      return res.status(400).send("Both files required");
    }

    const pool = await poolPromise;

    await pool.request()
      .input("doctor_id", sql.VarChar, doctor_id)
      .input("qualification", sql.VarChar, qualification)
      .input("certificate", sql.VarChar, certificate)
      .query(`
        UPDATE appointmentbooking.doctor
        SET qualification_file = @qualification,
            certificate_file = @certificate
        WHERE doctor_id = @doctor_id
      `);

    res.send({
      message: "Files uploaded successfully ✅"
    });

  } catch (err) {
    res.status(500).send(err.message);
  }
};