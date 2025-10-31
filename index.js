import express from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
import { pool } from "./db.js";

dotenv.config();

const app = express();
const upload = multer({ dest: "uploads/" });

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET
});

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

app.get("/", async (req, res) => {
  const result = await pool.query("SELECT * FROM products ORDER BY id DESC");
  res.render("index", { products: result.rows });
});

app.get("/add", (req, res) => res.render("add"));

app.post("/add", upload.single("image"), async (req, res) => {
  try {
    const { name, description, price } = req.body;
    const uploadResult = await cloudinary.uploader.upload(req.file.path);
    const imageUrl = uploadResult.secure_url;

    await pool.query(
      "INSERT INTO products (name, description, price, image_url) VALUES ($1, $2, $3, $4)",
      [name, description, price, imageUrl]
    );

    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.send("Error uploading product");
  }
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`🚀 DealX running on port ${PORT}`));