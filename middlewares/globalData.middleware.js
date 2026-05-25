let News = require('../models/News.model');
let Category = require('../models/Category.model');
let SiteSettings = require('../models/SiteSettings.model');
let NodeCache = require('node-cache')

let cache = new NodeCache()

const globalData = async (req, res, next) => {
    try {
        var siteSettings = cache.get('siteSettingsCache');
        var categories = cache.get('categoriesCache');
        var latestNews = cache.get('latestNewsCache');

        if (!categories && !latestNews && !siteSettings) {
            siteSettings = await SiteSettings.findOne().lean();
            latestNews = await News.find().sort({ createdAt: -1 }).limit(3).lean();
            let uniqueCategory = await News.distinct('category');
            categories = await Category.find({
                _id: { $in: uniqueCategory }
            }).lean();

            cache.set('categoriesCache', categories, 3600);
            cache.set('latestNewsCache', latestNews, 3600);
            cache.set('siteSettingsCache', siteSettings, 3600);
        }

        // Make available in all EJS files
        res.locals.siteSettings = siteSettings;
        res.locals.menus = categories;
        res.locals.latestNews = latestNews;
        res.locals.query = req.query
        next();
    } catch (error) {
        next(error);
    }
};
module.exports = globalData;