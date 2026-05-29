"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const express_1 = __importDefault(require("express"));
const express_handlebars_1 = require("express-handlebars");
const express_session_1 = __importDefault(require("express-session"));
const path_1 = __importDefault(require("path"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const database_1 = require("./config/database");
const User_1 = require("./entities/User");
const routes_1 = __importDefault(require("./routes"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// Handlebars setup
app.engine('hbs', (0, express_handlebars_1.engine)({
    extname: 'hbs',
    defaultLayout: 'main',
    layoutsDir: path_1.default.join(__dirname, 'views/layouts'),
    partialsDir: path_1.default.join(__dirname, 'views/partials'),
    helpers: {
        eq: (a, b) => a === b,
        gt: (a, b) => a > b,
        formatDate: (date) => {
            if (!date)
                return '';
            return new Date(date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
            });
        },
        json: (obj) => JSON.stringify(obj),
        lowercase: (str) => str ? str.toLowerCase() : '',
        firstLetter: (name) => name ? name.charAt(0).toUpperCase() : '?',
    },
}));
app.set('view engine', 'hbs');
app.set('views', path_1.default.join(__dirname, 'views'));
// Session middleware
app.use((0, express_session_1.default)({
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-this-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
}));
// Middleware
app.use(express_1.default.urlencoded({ extended: true }));
app.use(express_1.default.json());
app.use(express_1.default.static(path_1.default.join(__dirname, '../public')));
// Make session data available to views
app.use((req, res, next) => {
    res.locals.user = req.session && req.session.userId ? {
        id: req.session.userId,
        name: req.session.userName,
        email: req.session.userEmail,
        role: req.session.userRole,
    } : null;
    res.locals.error = req.query.error || null;
    res.locals.success = req.query.success || null;
    next();
});
// Routes
app.use(routes_1.default);
// Error handler for 404
app.use((req, res) => {
    res.status(404).render('errors/404', { title: 'Page Not Found' });
});
// Initialize database and start server
database_1.AppDataSource.initialize()
    .then(async () => {
    console.log('Database connected successfully');
    // Seed default admin user if no users exist
    const userRepo = database_1.AppDataSource.getRepository(User_1.User);
    const userCount = await userRepo.count();
    if (userCount === 0) {
        const adminUser = userRepo.create({
            fullName: 'Administrator',
            email: 'admin@example.com',
            role: 'admin',
            status: 'active',
            password: await bcryptjs_1.default.hash('admin123', 10),
            departmentId: null,
        });
        await userRepo.save(adminUser);
        console.log('Default admin user created: admin@example.com / admin123');
    }
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
})
    .catch((error) => {
    console.error('Error during Data Source initialization:', error);
});
//# sourceMappingURL=app.js.map