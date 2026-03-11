const express = require("express");
const { products } = require("../data/store");
const router = express.Router();
router.get("/", (req, res) => {
  let r = [...products];
  if (req.query.category) r = r.filter(p => p.category.toLowerCase() === req.query.category.toLowerCase());
  if (req.query.search)   r = r.filter(p => p.title.toLowerCase().includes(req.query.search.toLowerCase()));
  res.json({ success:true, count:r.length, data:r });
});
router.get("/:id", (req, res) => {
  const p = products.find(p => p.id === Number(req.params.id));
  if (!p) return res.status(404).json({ success:false, message:"Product not found" });
  res.json({ success:true, data:p });
});
module.exports = router;
