import Product from "../models/Product.js";

export const createProduct = async (req, res) => {
  try {
    const { name, description, price, images, videos, stock, category, offer } = req.body;

    if (!name || !description || !price || !category) {
      return res.status(400).json({ error: "Required fields missing" });
    }

    const product = await Product.create({
      name,
      description,
      price,
      images: images || [],
      videos: videos || [],
      stock: stock || 0,
      category,
      offer: offer || '',
    });

    res.status(201).json(product);
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ error: "Server error" });
  }
};

export const getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch products" });
  }
};

export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch product" });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { name, description, price, images, videos, stock, category, offer } = req.body;

    if (!name || !description || !price || !category) {
      return res.status(400).json({ error: "Required fields missing" });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name,
        description,
        price,
        images: images || [],
        videos: videos || [],
        stock: stock || 0,
        category,
        offer: offer || '',
      },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ error: "Server error" });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ error: "Server error" });
  }
};

