let mongoose = require('mongoose');

let Category = require('../models/Category.model');
let News = require('../models/News.model');
let Comment = require('../models/Comment.model');
let User = require('../models/User.model');
let paginate = require('../utils/paginate');
let { validationResult } = require('express-validator');
let createError = require('../utils/create-message')
let home = async (req, res, next) => {
    try {
        /* let articles = await News.find()
            .populate('category', 'name slug')
            .populate('author', 'fullname')
        .sort({ createdAt: 'desc' });

        let uniqueCategory = await News.distinct('category');
        let categories = await Category.find({ _id: { $in: uniqueCategory } });
        res.render('index', { articles, categories });
        res.render('index', { articles, categories }); */

        let paginateData = await paginate(News, {}, req.query, {
            populate: [
                { path: 'category', select: 'name slug' },
                { path: 'author', select: 'fullname' }
            ],
            sort: '-createdAt'
        })

        // res.json({ paginateData });

        // let categories = await Category.find();
        // res.render('index', { articles, categories });
        res.render('index', { paginateData });
    } catch (error) {
        next(error);
    }
};

let articleByCategories = async (req, res, next) => {
    try {
        let category = await Category.findOne({ 'slug': req.params.slug });
        if (!category) {
            return next(createError('Category not found', 404))
        }
        /* let articles = await News.find({ 'category': category._id })
            .populate('category', 'name slug')
            .populate('author', 'fullname')
            .sort({ createdAt: -1 }); */

        let paginateData = await paginate(News, { 'category': category._id }, req.query, {
            populate: [
                { path: 'category', select: 'name slug' },
                { path: 'author', select: 'fullname' }
            ],
            sort: '-createdAt'
        })



        res.render('category', { category, paginateData });
    } catch (error) {
        next(error);
    }
};



let search = async (req, res, next) => {
    let query = req.query.search;
    try {
        /* let articles = await News.find({
            $or: [
                { title: { $regex: query, $options: 'i' } },
                { content: { $regex: query, $options: 'i' } }
            ]
        }).populate('category', 'name slug')
            .populate('author', 'fullname')
            .sort({ createdAt: -1 }) */

        let paginateData = await paginate(News, {
            $or: [
                { title: { $regex: query, $options: 'i' } },
                { content: { $regex: query, $options: 'i' } }
            ]
        }, req.query, {
            populate: [
                { path: 'category', select: 'name slug' },
                { path: 'author', select: 'fullname' }
            ],
            sort: '-createdAt'
        })

        res.render('search', { paginateData, query: req.query });
    } catch (error) {
        next(error);
    }
};

let author = async (req, res, next) => {
    let id = req.params.id;

    try {
        let user = await User.findById(id);
        if (!user) {
            return next(createError('User not found', 404))
        }
        /*  let articles = await News.find({ author: user._id })
             .populate('category', 'name slug')
             .populate('author', 'fullname')
             .sort({ createdAt: -1 }) */

        let paginateData = await paginate(News, { 'author': user._id }, req.query, {
            populate: [
                { path: 'category', select: 'name slug' },
                { path: 'author', select: 'fullname' }
            ],
            sort: '-createdAt'
        })

        res.render('author', { author, paginateData });
    } catch (error) {
        next(error);
    }
};

let singleArticle = async (req, res, next) => {
    try {
        let article = await News.findById(req.params.id)
            .populate('category', 'name slug')
            .populate('author', 'fullname');
        if(!article){
            return next(createError('Article not found', 404))
        }

        // Get comments
        let comments = await Comment.find({
            article: req.params.id,
            status: 'approved'
        }).sort({ createdAt: -1 });

        res.render('single', {
            article,
            comments,
            errors: {},
            old: {}
        });
    } catch (error) {
        next(error);
    }
};

let addComment = async (req, res, next) => {
    try {

        let errors = validationResult(req);

        let article = await News.findById(req.params.id)
            .populate('category', 'name slug')
            .populate('author', 'fullname');
        
        if (!article) {
            return next(createError('Article not found', 404))
        }   

        // Get comments again
        let comments = await Comment.find({
            article: req.params.id,
            status: 'approved'
        }).sort({ createdAt: -1 });

        // Validation failed
        if (!errors.isEmpty()) {
            return res.status(422).render('single', {
                article,
                comments, // IMPORTANT
                errors: errors.mapped(),
                old: req.body
            });
        }

        // Save comment
        let { name, email, content } = req.body;

        let comment = new Comment({
            name,
            email,
            content,
            article: req.params.id
        });

        await comment.save();

        res.redirect('/single/' + req.params.id);

    } catch (error) {
        next(error);
    }
};

let SiteController = {
    home,
    articleByCategories,
    singleArticle,
    search,
    author,
    addComment
};

module.exports = SiteController;