require("dotenv").config();
const express = require("express");
const cors    = require("cors");

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin:"*", methods:["GET","POST","PUT","DELETE"], allowedHeaders:["Content-Type","Authorization"] }));
app.use(express.json());
app.use(express.urlencoded({ extended:true }));

app.use("/api/products",   require("./routes/products"));
app.use("/api/auth",       require("./routes/auth"));
app.use("/api/orders",     require("./routes/orders"));
app.use("/api/cart",       require("./routes/cart"));
app.use("/api/newsletter", require("./routes/newsletter"));

app.get("/", (req, res) => {
  res.json({
    success: true, message: "👟 .sneakers API is running",
    endpoints: {
      products:   "GET /api/products | GET /api/products/:id",
      auth:       "POST /api/auth/register | POST /api/auth/login",
      orders:     "POST /api/orders | GET /api/orders/my (auth) | GET /api/orders (auth)",
      cart:       "POST /api/cart/sync (auth) | GET /api/cart (auth) | DELETE /api/cart (auth)",
      newsletter: "POST /api/newsletter/subscribe | GET /api/newsletter/subscribers",
    }
  });
});

app.use((req, res) => res.status(404).json({ success:false, message:`Route ${req.originalUrl} not found` }));
app.use((err, req, res, _next) => { console.error(err.stack); res.status(500).json({ success:false, message:"Internal server error" }); });

app.listen(PORT, () => {
  console.log(`\n👟 .sneakers backend → http://localhost:${PORT}\n`);
});
