let isAdmin = (req,res,next)=>{
    /* if(req.role !== 'admin'){
        return res.status(401).send('Unauthorized: You are not an admin');
    }
    next(); */

    if(req.role == 'admin'){
        next()
    } else{
        res.redirect('/admin/dashboard');
    }
}
module.exports = isAdmin