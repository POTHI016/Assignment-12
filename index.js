import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import Item from "./models/Item.js";

dotenv.config();

const app = express();

// Middleware
app.use(bodyParser.json());

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("MongoDB Error:", err));

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", message: "Server Running" });
});

// GET all items
app.get("/items", async (req, res) => {
  const items = await Item.find();
  res.json(items);
});

// POST create item
app.post("/items", async (req, res) => {
  try {
    console.log("Received Body:", req.body); // Debug

    const { name, quantity, price } = req.body;

    // Validation
    if (!name || !quantity || !price) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const newItem = new Item({ name, quantity, price });
    await newItem.save();

    res.status(201).json({
      message: "Item added successfully",
      data: newItem
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to add item",
      details: error.message
    });
  }
});

// Start Server
app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
