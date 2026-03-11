const { v4: uuidv4 } = require("uuid");
const products = [
  { id:1, title:"Air Force",  price:119, description:"Classic Nike Air Force 1.", category:"AIR FORCE", sizes:[42,43,44,45], stock:50, colors:[{code:"black",img:"./img/air.png"},{code:"darkblue",img:"./img/air2.png"}] },
  { id:2, title:"Air Jordan",  price:149, description:"Air Jordan — inspired by MJ.", category:"JORDAN",    sizes:[40,41,42,43,44], stock:35, colors:[{code:"lightgray",img:"./img/jordan.png"},{code:"green",img:"./img/jordan2.png"}] },
  { id:3, title:"Blazer",      price:109, description:"Retro basketball style.", category:"BLAZER",    sizes:[41,42,43,44], stock:40, colors:[{code:"lightgray",img:"./img/blazer.png"},{code:"green",img:"./img/blazer2.png"}] },
  { id:4, title:"Crater",      price:129, description:"Made with recycled materials.", category:"CRATER",    sizes:[42,43,44,45], stock:25, colors:[{code:"black",img:"./img/crater.png"},{code:"lightgray",img:"./img/crater2.png"}] },
  { id:5, title:"Hippie",      price:99,  description:"Casual everyday sneaker.", category:"HIPPIE",    sizes:[40,41,42,43], stock:60, colors:[{code:"gray",img:"./img/hippie.png"},{code:"black",img:"./img/hippie2.png"}] },
];
const users = new Map();
const orders = [];
const subscribers = new Set();
const carts = new Map();
module.exports = { products, users, orders, subscribers, carts, uuidv4 };
