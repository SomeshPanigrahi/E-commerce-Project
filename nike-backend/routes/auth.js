const express = require("express");
const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const { users, uuidv4 } = require("../data/store");
const router = express.Router();
const sign = u => jwt.sign({ id:u.id, email:u.email, name:u.name }, process.env.JWT_SECRET, { expiresIn:"7d" });

router.post("/register",
  [body("name").trim().notEmpty(), body("email").isEmail(), body("password").isLength({ min:6 })],
  async (req, res) => {
    const err = validationResult(req);
    if (!err.isEmpty()) return res.status(400).json({ success:false, errors:err.array() });
    const { name, email, password } = req.body;
    if (users.has(email)) return res.status(409).json({ success:false, message:"Email already registered" });
    const user = { id:uuidv4(), name, email, password:await bcrypt.hash(password,10), createdAt:new Date() };
    users.set(email, user);
    res.status(201).json({ success:true, token:sign(user), user:{ id:user.id, name, email } });
  }
);

router.post("/login",
  [body("email").isEmail(), body("password").notEmpty()],
  async (req, res) => {
    const err = validationResult(req);
    if (!err.isEmpty()) return res.status(400).json({ success:false, errors:err.array() });
    const { email, password } = req.body;
    const user = users.get(email);
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ success:false, message:"Invalid email or password" });
    res.json({ success:true, token:sign(user), user:{ id:user.id, name:user.name, email } });
  }
);
module.exports = router;
