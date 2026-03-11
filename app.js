// ============================================================
//  .sneakers — app.js  (frontend, connects to backend API)
// ============================================================

const API_BASE  = "http://localhost:5000/api";
const CART_KEY  = "sneakers_cart";
const TOKEN_KEY = "nike_token";
const USER_KEY  = "nike_user";

// ── Toast ─────────────────────────────────────────────────────
function showToast(msg, isError = false) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.className = "toast" + (isError ? " error" : "") + " show";
  setTimeout(() => t.classList.remove("show"), 3500);
}

// ── Cart helpers ──────────────────────────────────────────────
function getCart() { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); }
function saveCart(cart) { localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartBadge(); }

function updateCartBadge() {
  const badge = document.getElementById("cartBadge");
  if (!badge) return;
  const total = getCart().reduce((s, i) => s + i.quantity, 0);
  badge.textContent = total;
}

function addToCart(item) {
  const cart = getCart();
  const existing = cart.find(c =>
    c.productId === item.productId && c.size === item.size && c.color === item.color
  );
  if (existing) { existing.quantity += 1; }
  else { cart.push({ ...item, quantity: 1 }); }
  saveCart(cart);
}

// ── Auth-aware navbar ─────────────────────────────────────────
function initNavUser() {
  const area = document.getElementById("navUserArea");
  if (!area) return;
  const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
  if (user) {
    area.innerHTML = `<a href="profile.html">${user.name.split(" ")[0].toUpperCase()}</a>`;
  } else {
    area.innerHTML = `<a href="login.html" class="loginLink">LOGIN</a>`;
  }
}

// ── Products from API ─────────────────────────────────────────
const wrapper             = document.querySelector(".sliderWrapper");
const menuItems           = document.querySelectorAll(".menuItem");
const currentProductImg   = document.querySelector(".productImg");
const currentProductTitle = document.querySelector(".productTitle");
const currentProductPrice = document.querySelector(".productPrice");
const currentProductColors = document.querySelectorAll(".color");
const currentProductSizes  = document.querySelectorAll(".size");

let products         = [];
let choosenProduct   = null;
let selectedSize     = null;
let selectedColorIdx = 0;

async function loadProducts() {
  try {
    const res  = await fetch(`${API_BASE}/products`);
    const json = await res.json();
    products       = json.data;
    choosenProduct = products[0];
    updateProductDisplay(choosenProduct);
  } catch { /* keep static HTML */ }
}

function updateProductDisplay(product) {
  if (!product) return;
  if (currentProductTitle) currentProductTitle.textContent = product.title;
  if (currentProductPrice) currentProductPrice.textContent = "$" + product.price;
  if (currentProductImg)   currentProductImg.src = product.colors[0].img;
  selectedColorIdx = 0;
  selectedSize = null;
  currentProductSizes.forEach(s => { s.style.backgroundColor = "white"; s.style.color = "black"; });
  currentProductColors.forEach((el, i) => {
    el.style.backgroundColor = product.colors[i]?.code || "transparent";
    el.classList.toggle("selected", i === 0);
  });
}

menuItems.forEach((item, index) => {
  item.addEventListener("click", () => {
    if (wrapper) wrapper.style.transform = `translateX(${-100 * index}vw)`;
    if (products[index]) { choosenProduct = products[index]; updateProductDisplay(choosenProduct); }
  });
});

currentProductColors.forEach((color, index) => {
  color.addEventListener("click", () => {
    currentProductColors.forEach(c => c.classList.remove("selected"));
    color.classList.add("selected");
    selectedColorIdx = index;
    if (choosenProduct?.colors[index]) currentProductImg.src = choosenProduct.colors[index].img;
  });
});

currentProductSizes.forEach((size) => {
  size.addEventListener("click", () => {
    currentProductSizes.forEach(s => { s.style.backgroundColor = "white"; s.style.color = "black"; });
    size.style.backgroundColor = "black";
    size.style.color = "white";
    selectedSize = size.textContent;
  });
});

// ── BUY NOW button ────────────────────────────────────────────
const productButton = document.querySelector(".productButton");
const payment       = document.querySelector(".payment");
const closeBtn      = document.querySelector(".close");

if (productButton) {
  productButton.addEventListener("click", () => {
    if (!selectedSize) { showToast("Please select a size first!", true); return; }
    payment.style.display = "flex";
  });
}
if (closeBtn) closeBtn.addEventListener("click", () => { payment.style.display = "none"; });

// ── ADD TO CART button ────────────────────────────────────────
const addToCartBtn = document.querySelector(".addToCartButton");
if (addToCartBtn) {
  addToCartBtn.addEventListener("click", () => {
    if (!selectedSize) { showToast("Please select a size first!", true); return; }
    if (!choosenProduct) return;
    const colorData = choosenProduct.colors[selectedColorIdx] || choosenProduct.colors[0];
    addToCart({
      productId: choosenProduct.id,
      title:     choosenProduct.title,
      price:     choosenProduct.price,
      size:      selectedSize,
      color:     colorData.code,
      colorImg:  colorData.img,
    });
    showToast(`${choosenProduct.title} (Size ${selectedSize}) added to cart! 🛒`);
  });
}

// ── CHECKOUT (direct buy modal) ───────────────────────────────
const payButton = document.querySelector(".payButton");
if (payButton) {
  payButton.addEventListener("click", async () => {
    const inputs      = document.querySelectorAll(".payInput");
    const name        = inputs[0]?.value.trim();
    const phone       = inputs[1]?.value.trim();
    const address     = inputs[2]?.value.trim();
    const cardNumber  = inputs[3]?.value.trim();
    const expiryMonth = inputs[4]?.value.trim();
    const expiryYear  = inputs[5]?.value.trim();
    const cvv         = inputs[6]?.value.trim();
    if (!name||!phone||!address||!cardNumber||!expiryMonth||!expiryYear||!cvv) {
      showToast("Please fill in all fields.", true); return;
    }
    if (!selectedSize) { showToast("Please select a size.", true); return; }
    const colorData = choosenProduct.colors[selectedColorIdx] || choosenProduct.colors[0];
    payButton.textContent = "Processing...";
    payButton.disabled = true;
    try {
      const res  = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, address, cardNumber, expiryMonth, expiryYear, cvv,
          productId: choosenProduct.id, size: selectedSize, color: colorData.code }),
      });
      const json = await res.json();
      if (json.success) {
        showToast(`Order placed! ID: ${json.data.orderId}`);
        payment.style.display = "none";
        inputs.forEach(i => (i.value = ""));
      } else {
        showToast((json.errors ? json.errors.map(e=>e.msg).join(", ") : json.message), true);
      }
    } catch { showToast("Cannot reach the server.", true); }
    finally { payButton.textContent = "Checkout!"; payButton.disabled = false; }
  });
}

// ── NEWSLETTER ────────────────────────────────────────────────
const fButton = document.querySelector(".fButton");
const fInput  = document.querySelector(".fInput");
if (fButton && fInput) {
  fButton.addEventListener("click", async () => {
    const email = fInput.value.trim();
    if (!email) { showToast("Please enter your email.", true); return; }
    try {
      const res  = await fetch(`${API_BASE}/newsletter/subscribe`, {
        method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({email}),
      });
      const json = await res.json();
      showToast(json.success ? json.message : json.message, !json.success);
      if (json.success) fInput.value = "";
    } catch { showToast("Could not subscribe.", true); }
  });
}

// ── SEARCH ────────────────────────────────────────────────────
const searchInput = document.querySelector(".searchInput");
let searchTimer = null;
if (searchInput) {
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(async () => {
      const q = searchInput.value.trim();
      if (!q) { loadProducts(); return; }
      try {
        const res  = await fetch(`${API_BASE}/products?search=${encodeURIComponent(q)}`);
        const json = await res.json();
        if (json.data?.length > 0) { choosenProduct = json.data[0]; updateProductDisplay(choosenProduct); }
      } catch { /* silent */ }
    }, 400);
  });
}

// ── INIT ──────────────────────────────────────────────────────
initNavUser();
updateCartBadge();
loadProducts();
