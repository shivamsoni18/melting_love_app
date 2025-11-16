import mongoose from "mongoose";

const announcementBarSchema = new mongoose.Schema({
  text: { type: String, required: true, default: "Welcome to our store!" },
  isEnabled: { type: Boolean, default: true },
  backgroundColor: { type: String, default: "#000000" },
  textColor: { type: String, default: "#ffffff" },
  animationSpeed: { type: Number, default: 20 }, // Speed in seconds
}, { timestamps: true });

export default mongoose.model("AnnouncementBar", announcementBarSchema);

