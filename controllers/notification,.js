const express = require("express");
const admin = require("./firebase");

const router = express.Router();

router.post("/send-notification", async (req, res) => {

  const { token, title, body } = req.body;

  try {

    await admin.messaging().send({
      token: token,
      notification: {
        title: title,
        body: body,
      },
    });

    res.send("Notification Sent");

  } catch (error) {

    console.log(error);
    res.status(500).send(error);

  }

});

module.exports = router;