const express = require("express");
const { body, validationResult } = require("express-validator");
const { orders, products, uuidv4 } = require("../data/store");
const { protect } = require("../middleware/auth");
const router = express.Router();

router.post("/",
  [body("name").trim().notEmpty(), body("phone").trim().notEmpty(), body("address").trim().notEmpty(),
   body("cardNumber").trim().notEmpty(), body("expiryMonth").trim().notEmpty(), body("expiryYear").trim().notEmpty(),
   body("cvv").trim().notEmpty(), body("productId").notEmpty(), body("size").notEmpty(), body("color").notEmpty()],
  (req, res) => {
    const err = validationResult(req);
    if (!err.isEmpty()) return res.status(400).json({ success:false, errors:err.array() });
    const { name, phone, address, productId, size, color } = req.body;
    const product = products.find(p => p.id === Number(productId));
    if (!product) return res.status(404).json({ success:false, message:"Product not found" });
    if (product.stock <= 0) return res.status(400).json({ success:false, message:"Out of stock" });
    product.stock -= 1;
    let userId = null;
    const auth = req.headers.authorization;
    if (auth && auth.startsWith("Bearer ")) {
      try { const jwt=require("jsonwebtoken"); userId=jwt.verify(auth.split(" ")[1],process.env.JWT_SECRET).id; } catch {}
    }
    const order = { id:uuidv4(), userId, customer:{name,phone,address}, product:{id:product.id,title:product.title,price:product.price,size,color}, totalAmount:product.price, status:"confirmed", createdAt:new Date() };
    orders.push(order);
    res.status(201).json({ success:true, message:"Order placed! \uD83C\uDF89", data:{ orderId:order.id, product:order.product.title, amount:`$${order.totalAmount}`, status:order.status } });
  }
);

router.get("/my", protect, (req, res) => {
  const mine = orders.filter(o => o.userId === req.user.id);
  res.json({ success:true, count:mine.length, data:[...mine].reverse() });
});

router.get("/", protect, (req, res) => res.json({ success:true, count:orders.length, data:[...orders].reverse() }));

router.get("/:id", protect, (req, res) => {
  const o = orders.find(o => o.id === req.params.id);
  if (!o) return res.status(404).json({ success:false, message:"Order not found" });
  res.json({ success:true, data:o });
});
module.exports = router;
