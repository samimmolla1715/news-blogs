let express = require('express');
let router = express.Router();
let bcrypt = require('bcryptjs');
let jwt = require('jsonwebtoken')
let User = require('../models/User.model.js');
let createError = require('../utils/create-message.js')
let {validationResult} = require('express-validator');

let login = async (req, res) => {
    if (req.cookies.token) {
        return res.redirect('/admin/dashboard');
    }
    res.render('admin/login', {
        layout: false,
        errors: 0
    })
}
let postLogin = async (req, res, next) => { 
    let errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.render('admin/login', {
            errors: errors.array(),
            layout: false,
        });
    }

    let {username, password} = req.body

    try {
        let user = await User.findOne({username});
        if (!user) {
            // return next(createError('User not found', 401))
            return res.render('admin/login', {
                layout: false,
                errors: [{ msg: 'User not found' }]
            });
        }
        let isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            // return next(createError('Invalid password', 401))
            return res.render('admin/login', {
                layout: false,
                errors: [{ msg: 'Invalid password' }]
            });
        }
        let cookieData = {id: user._id, fullname: user.fullname, username: user.username, role: user.role};
        let token = jwt.sign(cookieData, process.env.JWT_SECRET, {expiresIn: '1h'});
        res.cookie('token', token, {maxAge: 1000 * 60 * 60});
        res.redirect('/admin/dashboard');
    } catch (error) {
        next(error);
    }
}
let logout = async (req, res) => { 
    res.clearCookie('token');
    res.redirect('/admin');
}

module.exports = {
    login,
    postLogin,
    logout
}