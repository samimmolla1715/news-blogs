let Comment = require('../models/Comment.model')
let News = require('../models/News.model')
let createError = require('../utils/create-message');

let comments = async (req, res) => { 
    try {
        let comments;
        let news = await News.find({author: req.id}).distinct('_id')

        if(req.role == 'admin') {
            comments = await Comment.find().populate('article', 'title')
        }
        else{
            comments = await Comment.find({article: {$in: news}}).populate('article', 'title')
        }
        // res.json({comments})
        res.render('admin/comments/index', {comments})
    } catch (error) {
        console.log(error);
    }
}

let updateCommentStatus = async (req, res, next) => { 
    try {
        let comment = await Comment.findById(req.params.id)
        if(!comment) {
            return next(createError('Comment not found', 404))
        }
        comment.status = req.body.status
        await comment.save()
        res.json({success: true})
    } catch (error) {
        next(error)
    }
}
let deleteComment = async (req, res, next) => { 
    try {
        let comment = await Comment.findByIdAndDelete(req.params.id)
        if(!comment) {
            return next(createError('Comment not found', 404))
        }
        res.json({success: true})
    } catch (error) {
        next(error)
    }
}


module.exports = {
    comments,
    updateCommentStatus,
    deleteComment
}
