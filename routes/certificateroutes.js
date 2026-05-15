const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploads");
const certificateController = require("../controllers/certificatecontrollers");

// multiple file upload
router.post(
  "/upload",
  upload.fields([
    { name: "qualification", maxCount: 1 },
    { name: "certificate", maxCount: 1 }
  ]),
  certificateController.uploadCertificates
);

module.exports = router;