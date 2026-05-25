let { body } = require('express-validator');

let loginValidation = [
    body('username')
        .trim()
        .notEmpty().withMessage('Username is required')
        .isLength({min: 3, max: 10}).withMessage('Username must be between 3 and 10 characters')
        .matches(/^\S+$/).withMessage('Username must not contain spaces'),

    body('password')
        .trim()
        .notEmpty().withMessage('Password is required')
        .isLength({min: 3, max: 10}).withMessage('Password must be between 3 and 10 characters')
]

let createCategoryValidation = [
    body('name')
        .trim()
        .notEmpty().withMessage('Name is required')
        .isLength({min: 3, max: 245}).withMessage('Name must be between 3 and 10 characters'),

    body('description')
        .trim()
        .isLength({min: 3, max: 100}).withMessage('Description must be between 3 and 100 characters')
]

let createUserValidation = [
    body('fullname')
        .trim()
        .notEmpty().withMessage('Fullname is required')
        .isLength({min: 3, max: 10}).withMessage('Fullname must be between 3 and 10 characters'),

    body('username')
        .trim()
        .notEmpty().withMessage('Username is required')
        .isLength({min: 3, max: 10}).withMessage('Username must be between 3 and 10 characters')
        .matches(/^\S+$/).withMessage('Username must not contain spaces'),

    body('password')
        .trim()
        .notEmpty().withMessage('Password is required')
        .isLength({min: 3, max: 10}).withMessage('Password must be between 3 and 10 characters'),

    body('role')
        .trim()
        .notEmpty().withMessage('Role is required')
        .isIn(['author', 'admin']).withMessage('Role must be author or admin')
]
let updateUserValidation = [
    body('fullname')
        .trim()
        .notEmpty().withMessage('Fullname is required')
        .isLength({min: 3, max: 10}).withMessage('Fullname must be between 3 and 10 characters'),
    body('password')
        .optional({checkFalsy: true})
        .trim()
        .isLength({min: 3, max: 10}).withMessage('Password must be between 3 and 10 characters'),

    body('username')
        .trim()
        .notEmpty().withMessage('Username is required')
        .isLength({min: 3, max: 10}).withMessage('Username must be between 3 and 10 characters')
        .matches(/^\S+$/).withMessage('Username must not contain spaces'),

    body('role')
        .trim()
        .notEmpty().withMessage('Role is required')
        .isIn(['author', 'admin']).withMessage('Role must be author or admin')
]

let articleValidation = [
    body('title')
        .trim()
        .notEmpty().withMessage('Title is required')
        .isLength({min: 3, max: 245}).withMessage('Title must be between 3 and 10 characters'),

    body('content')
        .trim()
        .notEmpty().withMessage('Content is required')
        .isLength({min: 50, max: 1500}).withMessage('Content must be between 3 and 100 characters'),

    body('category')
        .trim()
        .notEmpty().withMessage('Category is required'),
    
    body('image')
        .custom((value, { req }) => {
            if (!req.file) {
                throw new Error('Image is required');
            }
            const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg'];
            if (!allowedMimeTypes.includes(req.file.mimetype)) {
                throw new Error('Invalid image format');
            }
            return true;
        })
]

let commentValidation = [
    body('name')
        .trim()
        .notEmpty().withMessage('Name is required')
        .isLength({min: 3, max: 245}).withMessage('Name must be between 3 and 10 characters'),
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Invalid email format'),
    body('content')
        .trim()
        .notEmpty().withMessage('Content is required')
        .isLength({min: 3, max: 1500}).withMessage('Content must be between 3 and 1500 characters'),
]

module.exports = {
    loginValidation,
    createCategoryValidation,
    createUserValidation,
    updateUserValidation,
    articleValidation,
    commentValidation
};

