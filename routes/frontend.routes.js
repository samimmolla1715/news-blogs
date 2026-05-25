let express = require('express');
let router = express.Router();
let SiteController = require('../controllers/SiteController');
let globalData = require('../middlewares/globalData.middleware');
let validation = require('../middlewares/validation.middleware');

router.use(globalData);

router.get('/', SiteController.home);
router.get('/category/:slug', SiteController.articleByCategories);
router.get('/single/:id', SiteController.singleArticle);
router.get('/author/:id', SiteController.author);
router.get('/search', SiteController.search);


router.post('/single/:id/comment', validation.commentValidation, SiteController.addComment);

router.use((req, res) =>{
    return res.status(404).render('404', {
        status: 404,
        title: 'Page Not Found',
        message: 'The page you are looking for does not exist'
    });
})

router.use((err, req, res, next) => {
    const status = err.status || 500;
    res.status(status).render('errors', {
        status,
        message: err.message || 'Something went wrong',
    });
})



module.exports = router;