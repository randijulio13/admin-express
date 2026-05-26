import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { authController } from '../controllers/authController';
import { departmentController } from '../controllers/departmentController';
import { userController } from '../controllers/userController';
import { dashboardController } from '../controllers/dashboardController';

const router = Router();

// Auth routes (public)
router.get('/login', authMiddleware.redirectIfAuth, authController.loginForm);
router.post('/login', authController.login);
router.get('/logout', authController.logout);
router.post('/logout', authController.logout);

// Protected routes
router.use(authMiddleware.requireAuth);

// Dashboard
router.get('/', dashboardController.index);

// Profile
router.get('/profile', authController.profile);
router.post('/profile', authController.updateProfile);

// Departments
router.get('/departments', departmentController.index);
router.get('/departments/create', departmentController.create);
router.post('/departments', departmentController.store);
router.get('/departments/:id/edit', departmentController.edit);
router.post('/departments/:id', departmentController.update);
router.post('/departments/:id/delete', departmentController.destroy);

// Users
router.get('/users', userController.index);
router.get('/users/create', userController.create);
router.post('/users', userController.store);
router.get('/users/:id/edit', userController.edit);
router.post('/users/:id', userController.update);
router.post('/users/:id/delete', userController.destroy);

export default router;
