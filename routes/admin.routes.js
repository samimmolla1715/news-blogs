let express = require('express');
let router = express.Router();
let UserController = require('../controllers/UserController');


let CategoryController = require('../controllers/CategoryController');
let ArticleController = require('../controllers/ArticleController');
let CommentController = require('../controllers/CommentController');
let AuthController = require('../controllers/AuthController');
let DashboardController = require('../controllers/DashboardController');

let isLoggedIn = require('../middlewares/isLoggedIn.middleware');
let isAdmin = require('../middlewares/isAdmin.middleware');
let upload = require('../middlewares/multer.middleware');

let validation = require('../middlewares/validation.middleware');

// Admin Panel
router.get('/', AuthController.login);
router.post('/login', validation.loginValidation, AuthController.postLogin);
router.get('/logout', AuthController.logout);

router.use(isLoggedIn)
router.get('/dashboard', DashboardController.dashboard);
router.get('/settings', isAdmin, DashboardController.settings);
router.post('/save-site-settings', isAdmin, upload.single('website_logo'), DashboardController.saveSiteSettingsData);

// Article Crud
router.get('/articles', ArticleController.articles);
router.get('/add-article', ArticleController.addArticle);
router.post('/add-article', upload.single('image'), validation.articleValidation, ArticleController.postAddArticle);
router.get('/edit-article/:id', ArticleController.editArticle);
router.post('/edit-article/:id', upload.single('image'),validation.articleValidation, ArticleController.postEditArticle);
router.delete('/delete-article/:id', ArticleController.deleteArticle);

// Category Crud
router.get('/categories', isAdmin, CategoryController.categories);
router.get('/add-category', isAdmin, CategoryController.addCategory);
router.post('/add-category', isAdmin, validation.createCategoryValidation, CategoryController.postAddCategory);
router.get('/edit-category/:id', isAdmin, CategoryController.editCategory);
router.post('/edit-category/:id', isAdmin, validation.createCategoryValidation, CategoryController.postEditCategory);
router.delete('/delete-category/:id', isAdmin, CategoryController.deleteCategory);

// User Crud
router.get('/users', isAdmin, UserController.users);
router.get('/add-user', isAdmin, UserController.addUser);
router.post('/add-user', isAdmin, validation.createUserValidation, UserController.postAddUser);
router.get('/edit-user/:id', isAdmin, UserController.editUser);
router.post('/update-user/:id', isAdmin, validation.updateUserValidation, UserController.postEditUser);
router.delete('/delete-user/:id', isAdmin, UserController.deleteUser);

// Comments
router.get('/comments', CommentController.comments);
router.post('/update-comment-status/:id', CommentController.updateCommentStatus);
router.delete('/delete-comment/:id', CommentController.deleteComment);

router.use((req, res) => {
    res.status(404).render('admin/error', {
        status: 404,
        title: 'Page Not Found',
        message: 'The page you are looking for does not exist'
    });
});

router.use((err, req, res, next) => {
    const status = err.status || 500;
    const titles = {
        400: 'Bad Request',
        401: 'Unauthorized',
        403: 'Forbidden',
        404: 'Page Not Found',
        500: 'Internal Server Error'
    };
    res.status(status).render('admin/error', {
        status,
        title: titles[status] || 'Error',
        message: err.message || 'Something went wrong',
        stack: process.env.NODE_ENV === 'development' ? err.stack : null
    });
})
module.exports = router; 
/* router.use((err, req, res, next) => { 
    let view; 
    switch (err.status) {
        case 400: 
            view = 'admin/400';
            break; 
        case 401: view = 'admin/401'; break;
        case 403: view = 'admin/403'; break;
        case 404: view = 'admin/404'; break; 
        default: view = 'admin/500'; break; 
    } 
    res.status(err.status).render(view, 
    { 
        message: err.message || 'Something went wrong' 
    }); 
}) */

