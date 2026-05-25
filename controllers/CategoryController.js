let mongoose = require('mongoose');
let Article = mongoose.model('News');
let Category = mongoose.model('Category');
let createError = require('../utils/create-message');
let {validationResult} = require('express-validator');

let categories = async (req, res, next) => {
   try {
       let categories = await Category.find();
       res.render('admin/categories/index', { categories });
   } catch (error) {
       next(error);
   }
}
let addCategory = async (req, res) => {
    res.render('admin/categories/create', { errors: 0 });
}
let postAddCategory = async (req, res, next) => { 
    let errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.render('admin/categories/create', { errors: errors.array() });
    }
    try {
        await Category.create(req.body);
        res.redirect('/admin/categories');
    } catch (error) {
        next(error);
    }
}
let editCategory = async (req, res, next) => {
    let id = req.params.id;
    try {
        let category = await Category.findById(id);
        if (!category) {
            return next(createError('Category not found', 404))
        }
        res.render('admin/categories/update', { category, errors: 0 });
    } catch (error) {
        next(error);
    }
}
let postEditCategory = async (req, res, next) => { 
    let errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.render('admin/categories/update', { category: req.body, errors: errors.array(),  });
    }
    let id = req.params.id;
    try {
        let category = await Category.findById(id);
        if (!category) {
            return next(createError('Category not found', 404))
        }
        // Update fields
        category.name = req.body.name;
        category.description = req.body.description;

        // Save category
        // pre('validate') will auto-create slug
        await category.save();
        res.redirect('/admin/categories')
    } catch (error) {
        next(error);
    }
}
let deleteCategory = async (req, res, next) => { 
    let id = req.params.id;
    try {
        let category = await Category.findById(id);
        if (!category) {
           return next(createError('Category not found', 404))
        }
        let article = await Article.find({ category: category._id });
        if (article.length) {
            return res.status(400).json({success: false, message: 'Category has associated with articles'});
        }
        await category.deleteOne();
        res.json({success: true});
    } catch (error) {
        next(error);
    }
}

module.exports = {
    categories,
    addCategory,
    postAddCategory,
    editCategory,
    postEditCategory,
    deleteCategory,
}