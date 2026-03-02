const express = require("express");
const fs = require("fs");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const DATA_FILE = "./products.json";

// 🔹 Helper: Read data
function getProducts() {
  return JSON.parse(fs.readFileSync(DATA_FILE));
}

// 🔹 Helper: Write data
function saveProducts(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ✅ GET all products (with search + pagination)
app.get("/api/products", (req, res) => {
  let { name, category, page = 1, limit = 5 } = req.query;
  let products = getProducts();

  if (name)
    products = products.filter((p) =>
      p.name.toLowerCase().includes(name.toLowerCase())
    );
  if (category)
    products = products.filter((p) =>
      p.category.toLowerCase().includes(category.toLowerCase())
    );

  const start = (page - 1) * limit;
  const end = start + Number(limit);
  const paginated = products.slice(start, end);

  res.json({
    total: products.length,
    page: Number(page),
    totalPages: Math.ceil(products.length / limit),
    products: paginated,
  });
});

// ✅ GET single product
app.get("/api/products/:id", (req, res) => {
  const products = getProducts();
  const product = products.find((p) => p.id == req.params.id);
  if (!product) return res.status(404).json({ message: "Not found" });
  res.json(product);
});

// ✅ POST new product
app.post("/api/products", (req, res) => {
  const products = getProducts();
  const newProduct = { id: Date.now(), ...req.body };
  products.push(newProduct);
  saveProducts(products);
  res.status(201).json(newProduct);
});

// ✅ PUT update product
app.put("/api/products/:id", (req, res) => {
  const products = getProducts();
  const index = products.findIndex((p) => p.id == req.params.id);
  if (index === -1) return res.status(404).json({ message: "Not found" });
  products[index] = { ...products[index], ...req.body };
  saveProducts(products);
  res.json(products[index]);
});

// ✅ DELETE product
app.delete("/api/products/:id", (req, res) => {
  let products = getProducts();
  products = products.filter((p) => p.id != req.params.id);
  saveProducts(products);
  res.json({ message: "Deleted successfully" });
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));