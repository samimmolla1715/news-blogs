let express = require('express');
let app = express();
let mongoose = require('mongoose');
let expressLayouts = require('express-ejs-layouts');
let path = require('path');
let session = require('express-session');
let cookieParser = require('cookie-parser');
let flash = require('connect-flash');
require('dotenv').config();
let frontendRoutes = require('./routes/frontend.routes');
let adminRoutes = require('./routes/admin.routes');
let minifyHTML = require('express-minify-html-terser');


// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());
// View Engine
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layout'); // Set the default layout

// Database Connection
mongoose.connect(process.env.MONGODB_URI)

/* app.use(session({
  secret: process.env.JWT_SECRET,
  resave: false,
  saveUninitialized: true
}));
app.use(flash()); */

// Routes

app.use(minifyHTML({
    override:      true,
    exception_url: false,
    htmlMinifier: {
        removeComments:            true,
        collapseWhitespace:        true,
        collapseBooleanAttributes: true,
        removeAttributeQuotes:     true,
        removeEmptyAttributes:     true,
        minifyJS:                  true
    }
}));

app.use('/admin', (req, res, next) => {
  res.locals.layout = 'admin/layout';
  next();
}, adminRoutes);

app.use('/', frontendRoutes);




// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
