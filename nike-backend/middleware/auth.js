const jwt = require("jsonwebtoken");
const protect = (req, res, next) => {
  const h = req.headers.authorization;
  if (!h || !h.startsWith("Bearer ")) return res.status(401).json({ success:false, message:"No token" });
  try { req.user = jwt.verify(h.split(" ")[1], process.env.JWT_SECRET); next(); }
  catch { return res.status(401).json({ success:false, message:"Token invalid" }); }
};
module.exports = { protect };
