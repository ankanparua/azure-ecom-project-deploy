import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import Product from "../models/product.model.js";
import { uploadToBlob } from "../middlewares/multer.js";

export const addProduct = async (req, res) => {
  try {

    const imageUrls = [];

    if (req.files && req.files.length > 0) {

      for (const file of req.files) {

        const imageUrl =
          await uploadToBlob(file);

        imageUrls.push(imageUrl);
      }
    }

    const categoryId =
      req.body.category &&
      mongoose.Types.ObjectId.isValid(req.body.category)
        ? req.body.category
        : undefined;

    const product = new Product({
      name: req.body.name,
      price: req.body.price,
      offerPrice: req.body.offerPrice,
      smallDesc: req.body.smallDesc,
      longDesc: req.body.longDesc,
      weight: req.body.weight,
      category: categoryId,
      images: imageUrls,
    });

    await product.save();

    res.status(201).json({
      success: true,
      message: "Product added successfully",
      product,
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: "Failed to add product",
      error: error.message,
    });
  }
};

export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().populate("category");
    res.json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch products", error: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    if (product.images?.length > 0) {
      product.images.forEach((image) => {
        fs.unlink(path.join("uploads", image), (err) => { if (err) console.error(err.message); });
      });
    }
    await Product.findByIdAndDelete(id);
    res.json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to delete product", error: error.message });
  }
};
