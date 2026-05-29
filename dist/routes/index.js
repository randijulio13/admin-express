"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const authController_1 = require("../controllers/authController");
const departmentController_1 = require("../controllers/departmentController");
const userController_1 = require("../controllers/userController");
const dashboardController_1 = require("../controllers/dashboardController");
const router = (0, express_1.Router)();
// Auth routes (public)
router.get('/login', auth_1.authMiddleware.redirectIfAuth, authController_1.authController.loginForm);
router.post('/login', authController_1.authController.login);
router.get('/logout', authController_1.authController.logout);
router.post('/logout', authController_1.authController.logout);
// Protected routes
router.use(auth_1.authMiddleware.requireAuth);
// Dashboard
router.get('/', dashboardController_1.dashboardController.index);
// Profile
router.get('/profile', authController_1.authController.profile);
router.post('/profile', authController_1.authController.updateProfile);
// Departments
router.get('/departments', departmentController_1.departmentController.index);
router.get('/departments/create', departmentController_1.departmentController.create);
router.post('/departments', departmentController_1.departmentController.store);
router.get('/departments/:id/edit', departmentController_1.departmentController.edit);
router.post('/departments/:id', departmentController_1.departmentController.update);
router.post('/departments/:id/delete', departmentController_1.departmentController.destroy);
// Users
router.get('/users', userController_1.userController.index);
router.get('/users/create', userController_1.userController.create);
router.post('/users', userController_1.userController.store);
router.get('/users/:id/edit', userController_1.userController.edit);
router.post('/users/:id', userController_1.userController.update);
router.post('/users/:id/delete', userController_1.userController.destroy);
exports.default = router;
//# sourceMappingURL=index.js.map