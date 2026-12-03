import LandingConfig from "../models/LandingConfig.js";
import { validateYoutubeVideoUrl } from "../utils/youtubeValidation.js";

// @desc    Get landing page config
// @route   GET /api/landing-config
// @access  Public
export const getLandingConfig = async (req, res) => {
  try {
    const config = await LandingConfig.getConfig();
    res.status(200).json(config);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Whatsapp Channel Link
// @route   GET /api/landing-config/whatsapp-channel
// @access  Public
export const getWhatsappChannel = async (req, res) => {
  try {
    const config = await LandingConfig.getConfig();
    res.status(200).json({ whatsappChannel: config.whatsappChannel });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Careers YouTube Video URL
// @route   GET /api/landing-config/careers-youtube
// @access  Public
export const getCareersYoutubeUrl = async (req, res) => {
  try {
    const config = await LandingConfig.getConfig();
    res.status(200).json({
      success: true,
      careersYoutubeUrl: config.careersYoutubeUrl || "",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Careers YouTube Video URL
// @route   PUT /api/landing-config/careers-youtube
// @access  Private/Admin
export const updateCareersYoutubeUrl = async (req, res) => {
  try {
    const rawUrl = req.body?.careersYoutubeUrl;
    const validation = validateYoutubeVideoUrl(rawUrl);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: "Invalid YouTube URL",
        message: validation.error,
      });
    }

    const config = await LandingConfig.getConfig();
    config.careersYoutubeUrl = validation.url;
    const updatedConfig = await config.save();

    res.status(200).json({
      success: true,
      careersYoutubeUrl: updatedConfig.careersYoutubeUrl,
      message: "Careers YouTube video URL saved successfully.",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update landing page config
// @route   PUT /api/landing-config
// @access  Private/Admin
export const updateLandingConfig = async (req, res) => {
  try {
    const { contactUs, socialMedia, branches, floatingIcon, whatsappChannel, careersYoutubeUrl } = req.body;
    let config = await LandingConfig.getConfig();

    if (contactUs) config.contactUs = contactUs;
    if (socialMedia) config.socialMedia = socialMedia;
    if (branches) config.branches = branches;
    if (floatingIcon) config.floatingIcon = floatingIcon;
    if (whatsappChannel !== undefined) config.whatsappChannel = whatsappChannel;
    if (careersYoutubeUrl !== undefined) {
      if (String(careersYoutubeUrl).trim() === "") {
        config.careersYoutubeUrl = "";
      } else {
        const validation = validateYoutubeVideoUrl(careersYoutubeUrl);
        if (!validation.valid) {
          return res.status(400).json({
            success: false,
            error: "Invalid YouTube URL",
            message: validation.error,
          });
        }
        config.careersYoutubeUrl = validation.url;
      }
    }

    const updatedConfig = await config.save();
    res.status(200).json(updatedConfig);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
