const express  = require("express");
const { body, validationResult } = require("express-validator");
const { subscribers } = require("../data/store");
const router   = express.Router();

router.post("/subscribe",
  [body("email").isEmail().withMessage("Valid email is required")],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success:false, errors:errors.array() });
    const { email } = req.body;
    if (subscribers.has(email)) return res.status(409).json({ success:false, message:"Already subscribed!" });
    subscribers.add(email);
    res.status(201).json({ success:true, message:"Subscribed successfully! Welcome 🎉" });
  }
);

router.get("/subscribers", (req, res) => {
  res.json({ success:true, count:subscribers.size });
});

module.exports = router;
