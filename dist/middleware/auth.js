"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = void 0;
exports.authMiddleware = {
    // Check if user is authenticated
    requireAuth(req, res, next) {
        if (req.session && req.session.userId) {
            return next();
        }
        res.redirect('/login');
    },
    // Redirect authenticated users away from login page
    redirectIfAuth(req, res, next) {
        if (req.session && req.session.userId) {
            return res.redirect('/');
        }
        next();
    },
};
//# sourceMappingURL=auth.js.map