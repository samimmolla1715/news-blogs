const mongoose = require("mongoose");

const siteSettingsSchema = new mongoose.Schema(
  {
    website_title: {
      type: String,
      required: true,
      trim: true,
    },
    website_logo: {
      type: String, // usually a URL or file path
      required: true,
    },
    footer_description: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("SiteSettings", siteSettingsSchema);