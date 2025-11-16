import mongoose from "mongoose";

const carouselSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, required: true },
  buttonText: { type: String, default: '' },
  buttonLink: { type: String, default: '' },
  order: { type: Number, default: 0 }, // For sorting slides
  isActive: { type: Boolean, default: true }, // To enable/disable slides
}, { timestamps: true });

export default mongoose.model("Carousel", carouselSchema);

