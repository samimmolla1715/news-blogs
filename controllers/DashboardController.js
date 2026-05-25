let express = require('express');
let router = express.Router();
let Category = require('../models/Category.model')
let User = require('../models/User.model')
let Article = require('../models/News.model')
let SiteSettings = require('../models/SiteSettings.model')
let createError = require('../utils/create-message')

let dashboard = async (req, res, next) => {
    try {
        let articlesCount;

        // Admin → see everything
        if (req.user && req.user.role === 'admin') {
            articlesCount = await Article.countDocuments();
        } else {
            articlesCount = await Article.countDocuments({ author: req.id });
        }
        
        let categoriesCount = await Category.countDocuments();
        let usersCount = await User.countDocuments();

        res.render('admin/dashboard', { 
            categoriesCount, 
            usersCount, 
            articlesCount 
        });

    } catch (error) {
        next(error);
    }
};
let settings = async (req, res, next) => {
    try {
        let settings = await SiteSettings.findOne();
        res.render('admin/settings', { settings });
    } catch (error) {
        next(error)
    }
}

let saveSiteSettingsData = async (req, res, next) => {
  try {
    const { website_title, footer_description } = req.body;

    // Get existing settings
    const existingSettings = await SiteSettings.findOne();

    let website_logo;

    if (req.file) {
      // New logo uploaded
      website_logo = req.file.filename;
      // Delete old logo
      if (existingSettings && existingSettings.website_logo) {
        const filePath = path.join(__dirname, '../public/uploads', existingSettings.website_logo);
        if(fs.existsSync(filePath)){
            fs.unlinkSync(filePath);
        }
      }
    } else {
      // Keep old logo
      website_logo = existingSettings ? existingSettings.website_logo : null;
    }

    const updatedSettings = await SiteSettings.findOneAndUpdate(
      {},
      { website_title, website_logo, footer_description },
      { new: true, upsert: true }
    );

    res.redirect('/admin/settings');
  } catch (error) {
    next(error);
  }
};
module.exports = {
    dashboard,
    settings,
    saveSiteSettingsData
}