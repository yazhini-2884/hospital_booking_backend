const express = require("express");
const router = express.Router();

// ✅ Import ONLY once
const hospitalcontrollers = require("../controllers/hospitalcontrollers");

// ✅ ROUTES
router.put("/update", hospitalcontrollers.updateHospital);
router.put("/contact-details", hospitalcontrollers.updateContact);
router.put("/update-address", hospitalcontrollers.updateAddress);
router.put("/update-type", hospitalcontrollers.updateHospitalType);

// (optional but recommended)
router.get("/get", hospitalcontrollers.getHospital);

module.exports = router;