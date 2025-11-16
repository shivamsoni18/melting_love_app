import Carousel from "../models/Carousel.js";

// Create a new carousel slide
export const createCarouselSlide = async (req, res) => {
  try {
    const { title, description, image, buttonText, buttonLink, order, isActive } = req.body;

    if (!title || !description || !image) {
      return res.status(400).json({ error: "Title, description, and image are required" });
    }

    const slide = await Carousel.create({
      title,
      description,
      image,
      buttonText: buttonText || '',
      buttonLink: buttonLink || '',
      order: order || 0,
      isActive: isActive !== undefined ? isActive : true,
    });

    res.status(201).json(slide);
  } catch (error) {
    console.error("Error creating carousel slide:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get all carousel slides (for admin - includes inactive)
export const getAllCarouselSlides = async (req, res) => {
  try {
    const slides = await Carousel.find().sort({ order: 1, createdAt: -1 });
    res.json(slides);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch carousel slides" });
  }
};

// Get active carousel slides (for public website)
export const getActiveCarouselSlides = async (req, res) => {
  try {
    const slides = await Carousel.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
    res.json(slides);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch active carousel slides" });
  }
};

// Get a single carousel slide by ID
export const getCarouselSlideById = async (req, res) => {
  try {
    const slide = await Carousel.findById(req.params.id);
    if (!slide) {
      return res.status(404).json({ error: "Carousel slide not found" });
    }
    res.json(slide);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch carousel slide" });
  }
};

// Update a carousel slide
export const updateCarouselSlide = async (req, res) => {
  try {
    const { title, description, image, buttonText, buttonLink, order, isActive } = req.body;

    if (!title || !description || !image) {
      return res.status(400).json({ error: "Title, description, and image are required" });
    }

    const slide = await Carousel.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description,
        image,
        buttonText: buttonText || '',
        buttonLink: buttonLink || '',
        order: order || 0,
        isActive: isActive !== undefined ? isActive : true,
      },
      { new: true, runValidators: true }
    );

    if (!slide) {
      return res.status(404).json({ error: "Carousel slide not found" });
    }

    res.json(slide);
  } catch (error) {
    console.error("Error updating carousel slide:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// Delete a carousel slide
export const deleteCarouselSlide = async (req, res) => {
  try {
    const slide = await Carousel.findByIdAndDelete(req.params.id);
    if (!slide) {
      return res.status(404).json({ error: "Carousel slide not found" });
    }
    res.json({ message: "Carousel slide deleted successfully" });
  } catch (error) {
    console.error("Error deleting carousel slide:", error);
    res.status(500).json({ error: "Server error" });
  }
};

