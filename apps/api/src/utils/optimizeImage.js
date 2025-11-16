import sharp from "sharp";

export const optimizeImageBuffer = async (buffer) => {
  return await sharp(buffer)
    .resize(800, 800, { fit: "inside" })   // ✅ resize
    .jpeg({ quality: 75 })                 // ✅ compress
    .toBuffer();
};

