const express  = require("express");
const { carts } = require("../data/store");
const { protect } = require("../middleware/auth");
const router   = express.Router();

// POST /api/cart/sync — save user's cart (JWT protected)
router.post("/sync", protect, (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items)) return res.status(400).json({ success:false, message:"items must be an array" });
  carts.set(req.user.id, items);
  res.json({ success:true, message:"Cart synced", count:items.length });
});

// GET /api/cart — get user's server-side cart (JWT protected)
router.get("/", protect, (req, res) => {
  const cart = carts.get(req.user.id) || [];
  res.json({ success:true, count:cart.length, data:cart });
});

// DELETE /api/cart — clear cart (JWT protected)
router.delete("/", protect, (req, res) => {
  carts.delete(req.user.id);
  res.json({ success:true, message:"Cart cleared" });
});

module.exports = router;
