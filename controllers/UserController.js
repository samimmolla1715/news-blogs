let mongoose = require('mongoose');

let Category = require('../models/Category.model');
let Article = require('../models/News.model');
let Comment = require('../models/Comment.model');
let User = require('../models/User.model');
let createError = require('../utils/create-message');
let {validationResult} = require('express-validator');

let users = async (req, res, next) => {
    try {
        let users = await User.find().lean();
        res.render('admin/users/index', { users });
    } catch (error) {
        next(error);
    }
}
let addUser = async (req, res, next) => {
    res.render('admin/users/create', { errors: 0 });
}
let postAddUser = async (req, res, next) => {
    let errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.render('admin/users/create', { errors: errors.array() });
    }
    await User.create(req.body);
    res.redirect('/admin/users');
}
let editUser = async (req, res,next) => {
    let id = req.params.id;
    try {
        let user = await User.findById(id);

        if (!user) {
            return next(createError('User not found', 404))
        }

        res.render('admin/users/update', { user, errors: 0 });

    } catch (error) {
        next(error);
    }
};
let postEditUser = async (req, res, next) => { 
    let errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.render('admin/users/update', { errors: errors.array(), user: req.body });
    }
    let id = req.params.id;
    let {fullname, username, password, role} = req.body;

    try {
        let user = await User.findById(id);
        if (!user) {
            return next(createError('User not found', 404))
        }
        user.fullname = fullname || user.fullname;
        user.username = username || user.username;
        if(password){
            user.password = password;
        }
        user.role = role || user.role;
        await user.save();
        res.redirect('/admin/users');
    } catch (error) {
        next(error);
    }
}
let deleteUser = async (req, res, next) => { 
    let id = req.params.id;
    try {
        let user = await User.findById(id);
        if (!user) {
            // return res.status(404).send('User not found');
            return next(createError('User not found', 404))
        }
        let article = await Article.find({author: id});
        if (article.length) {
            return res.status(400).json({success: false, message: 'User has associated with articles'});
        }
        await user.deleteOne();
        res.json({success: true})
    } catch (error) {
        next(error);
    }
}


module.exports = {
    users,
    addUser,
    postAddUser,
    editUser,
    postEditUser,
    deleteUser
}
