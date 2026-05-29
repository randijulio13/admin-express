"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const database_1 = require("../config/database");
const User_1 = require("../entities/User");
const userRepo = () => database_1.AppDataSource.getRepository(User_1.User);
exports.authController = {
    // Show login form
    async loginForm(req, res) {
        res.render('auth/login', {
            title: 'Login',
            layout: false,
            error: req.query.error || null,
        });
    },
    // Process login
    async login(req, res) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.redirect('/login?error=Email and password are required');
            }
            const user = await userRepo().findOne({
                where: { email: email.trim() },
                relations: ['department'],
            });
            if (!user) {
                return res.redirect('/login?error=Invalid email or password');
            }
            // Check if user has a password set
            if (!user.password) {
                return res.redirect('/login?error=Account not fully set up. Please contact administrator.');
            }
            const isValidPassword = await bcryptjs_1.default.compare(password, user.password);
            if (!isValidPassword) {
                return res.redirect('/login?error=Invalid email or password');
            }
            // Check if user is active
            if (user.status !== 'active') {
                return res.redirect('/login?error=Account is inactive. Please contact administrator.');
            }
            // Set session
            req.session.userId = user.id;
            req.session.userName = user.fullName;
            req.session.userEmail = user.email;
            req.session.userRole = user.role;
            res.redirect('/');
        }
        catch (error) {
            console.error('Login error:', error);
            res.redirect(`/login?error=${encodeURIComponent('An error occurred during login')}`);
        }
    },
    // Logout
    async logout(req, res) {
        req.session.destroy((err) => {
            if (err) {
                console.error('Logout error:', err);
            }
            res.redirect('/login');
        });
    },
    // Show profile
    async profile(req, res) {
        try {
            const userId = req.session.userId;
            const user = await userRepo().findOne({
                where: { id: userId },
                relations: ['department'],
            });
            if (!user) {
                return res.redirect('/login');
            }
            res.render('auth/profile', {
                title: 'My Profile',
                user,
                activeMenu: 'profile',
            });
        }
        catch (error) {
            console.error('Profile error:', error);
            res.redirect('/?error=Failed to load profile');
        }
    },
    // Update profile
    async updateProfile(req, res) {
        try {
            const userId = req.session.userId;
            const { fullName, email, currentPassword, newPassword, confirmPassword } = req.body;
            const user = await userRepo().findOneBy({ id: userId });
            if (!user) {
                return res.redirect('/login');
            }
            // Validate current password if changing password
            if (newPassword) {
                if (!currentPassword) {
                    return res.redirect('/profile?error=Current password is required to change password');
                }
                const isValid = await bcryptjs_1.default.compare(currentPassword, user.password);
                if (!isValid) {
                    return res.redirect('/profile?error=Current password is incorrect');
                }
                if (newPassword !== confirmPassword) {
                    return res.redirect('/profile?error=New passwords do not match');
                }
                if (newPassword.length < 6) {
                    return res.redirect('/profile?error=Password must be at least 6 characters');
                }
                user.password = await bcryptjs_1.default.hash(newPassword, 10);
            }
            user.fullName = fullName.trim();
            user.email = email.trim();
            await userRepo().save(user);
            // Update session
            req.session.userName = user.fullName;
            req.session.userEmail = user.email;
            res.redirect('/profile?success=Profile updated successfully');
        }
        catch (error) {
            console.error('Update profile error:', error);
            const errorMsg = error.message?.includes('UNIQUE constraint')
                ? 'Email already exists'
                : 'Failed to update profile';
            res.redirect(`/profile?error=${encodeURIComponent(errorMsg)}`);
        }
    },
};
//# sourceMappingURL=authController.js.map