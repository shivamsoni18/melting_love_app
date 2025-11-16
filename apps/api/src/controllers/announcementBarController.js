import AnnouncementBar from "../models/AnnouncementBar.js";

// Get announcement bar settings (public - no auth required)
export const getAnnouncementBar = async (req, res) => {
  try {
    // Get the first (and only) announcement bar record
    let announcementBar = await AnnouncementBar.findOne();
    
    // If no record exists, create a default one
    if (!announcementBar) {
      announcementBar = await AnnouncementBar.create({
        text: "🔥 Black Friday Sale 🔥",
        isEnabled: true,
        backgroundColor: "#000000",
        textColor: "#ffffff",
        animationSpeed: 20
      });
    }
    
    res.json(announcementBar);
  } catch (error) {
    console.error("Error fetching announcement bar:", error);
    res.status(500).json({ error: "Failed to fetch announcement bar" });
  }
};

// Update announcement bar settings (admin only)
export const updateAnnouncementBar = async (req, res) => {
  try {
    const { text, isEnabled, backgroundColor, textColor, animationSpeed } = req.body;

    // Get the first record or create if doesn't exist
    let announcementBar = await AnnouncementBar.findOne();
    
    if (!announcementBar) {
      // Create new if doesn't exist
      announcementBar = await AnnouncementBar.create({
        text: text || "🔥 Black Friday Sale 🔥",
        isEnabled: isEnabled !== undefined ? isEnabled : true,
        backgroundColor: backgroundColor || "#000000",
        textColor: textColor || "#ffffff",
        animationSpeed: animationSpeed || 20
      });
    } else {
      // Update existing
      if (text !== undefined) announcementBar.text = text;
      if (isEnabled !== undefined) announcementBar.isEnabled = isEnabled;
      if (backgroundColor !== undefined) announcementBar.backgroundColor = backgroundColor;
      if (textColor !== undefined) announcementBar.textColor = textColor;
      if (animationSpeed !== undefined) announcementBar.animationSpeed = animationSpeed;
      
      await announcementBar.save();
    }

    res.json(announcementBar);
  } catch (error) {
    console.error("Error updating announcement bar:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// Reset to default (admin only)
export const resetAnnouncementBar = async (req, res) => {
  try {
    let announcementBar = await AnnouncementBar.findOne();
    
    if (!announcementBar) {
      announcementBar = await AnnouncementBar.create({
        text: "🔥 Black Friday Sale 🔥",
        isEnabled: true,
        backgroundColor: "#000000",
        textColor: "#ffffff",
        animationSpeed: 20
      });
    } else {
      announcementBar.text = "🔥 Black Friday Sale 🔥";
      announcementBar.isEnabled = true;
      announcementBar.backgroundColor = "#000000";
      announcementBar.textColor = "#ffffff";
      announcementBar.animationSpeed = 20;
      await announcementBar.save();
    }

    res.json(announcementBar);
  } catch (error) {
    console.error("Error resetting announcement bar:", error);
    res.status(500).json({ error: "Server error" });
  }
};

