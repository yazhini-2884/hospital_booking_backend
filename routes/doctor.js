const express = require("express");
const router = express.Router();

const { 
  createDoctor,
  doctorLogin,
  getDoctorsByHospitalId,
  getDoctorById,
  getSingleDoctorByHospital
} = require("../controllers/doctorcontrollers");

// ✅ NEW DOCTOR REGISTRATION
router.post("/register", createDoctor);
router.post("/create", createDoctor); // alias for backward compatibility

// ✅ EXISTING DOCTOR LOGIN
router.post("/login", doctorLogin);

// ✅ GET ALL DOCTORS FOR A HOSPITAL
//router.get("/hospital/:hospital_id", getDoctorsByHospitalId);

// ✅ GET SPECIFIC DOCTOR DETAILS
router.get("/:doctor_id", getDoctorById);

router.get("/hospital-single/:hospital_id", getSingleDoctorByHospital);

module.exports = router;