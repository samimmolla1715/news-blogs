let mongoose = require('mongoose');

let Article = require('../models/News.model');
let Category = require('../models/Category.model');
let fs = require('fs');
let path = require('path')
let createError = require('../utils/create-message');
let {validationResult} = require('express-validator');

let articles = async (req, res, next) => {
    try {
        let categories = await Category.find();

        let query = {};

        // If not admin, restrict to own articles
        if (req.role !== 'admin') {
            query.author = req.id;
        }

        let articles = await Article.find(query)
            .populate('category', 'name')
            .populate('author', 'fullname');

        res.render('admin/articles/index', { articles, categories });

    } catch (error) {
        next(error)
    }
};
let addArticle = async (req, res, next) => {
    try {
        let categories = await Category.find();
        res.render('admin/articles/create', {
            categories,
            errors: 0 
        });
    } catch (error) {
        next(error)
    }
}
let postAddArticle = async (req, res, next) => { 
    let errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.render('admin/articles/create', {
            errors: errors.array(),
            categories: await Category.find()});
    }
    let { title, content, category } = req.body;
    try {
        let article = new Article({
            title,
            content,
            category,
            author: req.id,
            image: req.file ? req.file.filename : ''
        });
        await article.save();
        res.redirect('/admin/articles')
    } catch (error) {
        next(error);
    }
}
let editArticle = async (req, res, next) => {
    let id = req.params.id;
    try {
        let article = await Article.findById(id).populate('category','name').populate('author','fullname');
        if (!article) {
            // return res.status(404).send('Article not found');
            // let error = new Error('Article not found')
            // error.status = 404
            // return next(error)
            return next(  ('Article not found', 404))
        }
        if(req.role == 'author' && req.id != article.author._id){
            return res.status(403).send('Unauthorized');
        }
        let categories = await Category.find()
        res.render('admin/articles/update', { article, categories, errors: 0 });
    } catch (error) {
        next(error)
    }
}
let postEditArticle = async (req, res, next) => { 
    let id = req.params.id;
    let errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.render('admin/articles/update', {
            article: {
                ...req.body,
                _id: id
            },
            categories: await Category.find(),
            errors: errors.array(),
        })
    }

    
    try {
        let article = await Article.findById(id);
        if (!article) {
            return next(createError('Article not found', 404))
        }
        if(req.role == 'author' && req.id != article.author._id){
            return next(createError('Unauthorized', 403))

        }
        article.title = req.body.title || article.title;
        article.content = req.body.content || article.content;
        article.category = req.body.category || article.category;
        if(req.file){
            if(article.image){
               let filePath = path.join(__dirname, '../public/uploads',  article.image);
               fs.unlinkSync(filePath);
            }
            article.image = req.file.filename || ''
        }
        await article.save();
        res.redirect('/admin/articles')
    } catch (error) {
        next(error);
    }
}
let deleteArticle = async (req, res, next) => { 
    let id = req.params.id;
    try {
        let article = await Article.findById(id);
        if (!article) {
            return next(createError('Article not found', 404))
        }
        if(req.role == 'author' && req.id != article.author._id){
            return next(createError('Unauthorized', 403))
        }
        
        if(article.image){
            let filePath = path.join(__dirname, '../public/uploads',  article.image);
            fs.unlinkSync(filePath);
        }
        
        await article.deleteOne();
        res.json({success: true});
    } catch (error) {
        next(error);
    }
}

module.exports = {
    articles,
    addArticle,
    postAddArticle,
    editArticle,
    postEditArticle,
    deleteArticle
}