const { poolPromise, sql } = require("../config/db");

// ✅ REGISTER HOSPITAL
exports.updateHospital = async (req, res) => {
  try {
    const {
      hospital_id,
      hospital_name,
      register_no,
      email,
      address,
      helpline_no,
      hospital_type,
      department,
      hospital_certificate
    } = req.body;

    // ✅ hospital_id is must for update
    if (!hospital_id) {
      return res.status(400).send("hospital_id is required ❌");
    }

    const pool = await poolPromise;

    const result = await pool.request()
      .input("hospital_id", sql.VarChar, hospital_id)
      .input("hospital_name", sql.VarChar, hospital_name || null)
      .input("register_no", sql.VarChar, register_no || null)
      .input("email", sql.VarChar, email || null)
      .input("address", sql.VarChar, address || null)
      .input("helpline_no", sql.BigInt, helpline_no ? Number(helpline_no) : null)
      .input("hospital_type", sql.VarChar, hospital_type || null)
      .input("department", sql.VarChar, department || null)
      .input("hospital_certificate", sql.VarChar, hospital_certificate || null)

      .query(`
  UPDATE appointmentbooking.hospital
  SET 
    hospital_name = COALESCE(@hospital_name, hospital_name),
    register_no = COALESCE(@register_no, register_no),
    email = COALESCE(@email, email),
    address = COALESCE(@address, address),
    helpline_no = COALESCE(@helpline_no, helpline_no),
    hospital_type = COALESCE(@hospital_type, hospital_type),
    department = COALESCE(@department, department),
    hospital_certificate = COALESCE(@hospital_certificate, hospital_certificate)
  WHERE hospital_id = @hospital_id
`);

    // ✅ Check if row updated
    if (result.rowsAffected[0] === 0) {
      return res.status(404).send("Hospital not found ❌");
    }

    res.send({
      message: "Hospital updated successfully ✅"
    });

  } catch (err) {
    console.error("Update Error:", err);
    res.status(500).send(err.message);
  }
};

// ✅ GET HOSPITAL DETAILS
exports.getHospital = async (req, res) => {
  try {
    const { hospital_id } = req.query;

    if (!hospital_id) {
      return res.status(400).send("hospital_id required ❌");
    }

    const pool = await poolPromise;

    const result = await pool.request()
      .input("hospital_id", sql.VarChar, hospital_id)
      .query(`
        SELECT * FROM appointmentbooking.hospital
        WHERE hospital_id = @hospital_id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).send("Hospital not found ❌");
    }

    res.send(result.recordset[0]);

  } catch (err) {
    console.error(err);
    res.status(500).send(err.message);
  }
};

// ✅ UPDATE CONTACT
exports.updateContact = async (req, res) => {
  try {
    const { hospital_id, helpline_no } = req.body;

    const pool = await poolPromise;

    await pool.request()
      .input("hospital_id", sql.VarChar, hospital_id)
      .input("helpline_no", sql.BigInt, Number(helpline_no))

      .query(`
        UPDATE appointmentbooking.hospital
        SET helpline_no = @helpline_no
        WHERE hospital_id = @hospital_id
      `);

    res.send({ message: "Contact Updated ✅" });

  } catch (err) {
    res.status(500).send(err.message);
  }
};

// ✅// UPDATE HOSPITAL TYPE + DEPARTMENT
exports.updateHospitalType = async (req, res) => {
  try {
    const { hospital_id, hospital_type, department } = req.body;

    // 🔥 validation
    if (!hospital_id) {
      return res.status(400).send("hospital_id is required ❌");
    }

    const pool = await poolPromise;

    // ✅ Check hospital exists
    const check = await pool.request()
      .input("hospital_id", sql.VarChar, hospital_id)
      .query(`
        SELECT * FROM appointmentbooking.hospital
        WHERE hospital_id = @hospital_id
      `);

    if (check.recordset.length === 0) {
      return res.status(404).send("Hospital not found ❌");
    }

    // ✅ Update
    await pool.request()
      .input("hospital_id", sql.VarChar, hospital_id)
      .input("hospital_type", sql.VarChar, hospital_type || null)
      .input("department", sql.VarChar, department || null)
      .query(`
        UPDATE appointmentbooking.hospital
        SET 
          hospital_type = @hospital_type,
          department = @department
        WHERE hospital_id = @hospital_id
      `);

    res.send({
      message: "Hospital type & department updated ✅"
    });

  } catch (err) {
    console.error("ERROR:", err);
    res.status(500).send(err.message);
  }
};   

// ✅ UPDATE ADDRESS
exports.updateAddress = async (req, res) => {
  try {
    const {
      mobile_no,
      house_number,
      street,
      landmark,
      pincode,
      city,
      state
    } = req.body;

    if (!mobile_no) {
      return res.status(400).send("Mobile number required ❌");
    }


    const fullAddress = `${house_number}, ${street}, ${landmark}, ${pincode}, ${city}, ${state}`;

    const pool = await poolPromise;

    // ✅ Check user exists
    const check = await pool.request()
      .input("mobile_no", sql.BigInt, Number(mobile_no))
      .query(`
        SELECT * FROM appointmentbooking.hospital
        WHERE mobile_no = @mobile_no
      `);

    if (check.recordset.length === 0) {
      return res.status(404).send("User not found ❌");
    }

    // ✅ Update address
    await pool.request()
      .input("mobile_no", sql.BigInt, Number(mobile_no))
      .input("house_number", sql.VarChar, house_number)
      .input("street", sql.VarChar, street)
      .input("landmark", sql.VarChar, landmark)
      .input("pincode", sql.VarChar, pincode)
      .input("city", sql.VarChar, city)
      .input("state", sql.VarChar, state)

      .query(`
        UPDATE appointmentbooking.hospital
        SET 
          house_number = @house_number,
          street = @street,
          landmark = @landmark,
          pincode = @pincode,
          city = @city,
          state = @state
        WHERE mobile_no = @mobile_no
      `);

    res.send({
      message: "Address updated successfully ✅"
    });

  } catch (err) {
    console.error(err);
    res.status(500).send(err.message);
  }
};
