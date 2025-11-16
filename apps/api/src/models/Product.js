import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  images: { type: [String], default: [] }, // ✅ multiple images
  videos: { type: [String], default: [] }, // ✅ video URLs (max 15s, compressed)
  stock: { type: Number, default: 0 },
  category: { type: String, required: true }, // ✅ category field
  offer: { type: String, default: '' }, // ✅ special offer text (e.g., "Buy 1 Get 1 Free")
}, { timestamps: true });

export default mongoose.model("Product", productSchema);
