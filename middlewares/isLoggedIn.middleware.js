let jwt = require('jsonwebtoken');
let isLoggedIn = (req, res, next) => {
    try {
        let token = req.cookies.token;
        if (!token) {
            return res.redirect('/admin');
        }
        let tokenData = jwt.verify(token, process.env.JWT_SECRET);
        console.log(tokenData)
        req.role = tokenData.role
        req.fullname = tokenData.fullname
        req.id = tokenData.id
         // ✅ Share with views (THIS is what EJS needs)
        res.locals.user = tokenData;
        next();
    } catch (error) {
        res.status(401).send('Unauthorized: Invalid token');
    }
}

module.exports = isLoggedIn