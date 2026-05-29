"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userController = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const database_1 = require("../config/database");
const User_1 = require("../entities/User");
const Department_1 = require("../entities/Department");
const userRepo = () => database_1.AppDataSource.getRepository(User_1.User);
const departmentRepo = () => database_1.AppDataSource.getRepository(Department_1.Department);
const ITEMS_PER_PAGE = 10;
function buildPagination(totalItems, currentPage, baseUrl, search) {
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
    const pages = [];
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
    if (endPage - startPage + 1 < maxVisible) {
        startPage = Math.max(1, endPage - maxVisible + 1);
    }
    for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
    }
    const searchParam = search ? `&search=${encodeURIComponent(search)}` : '';
    return {
        currentPage,
        totalPages,
        totalItems,
        itemsPerPage: ITEMS_PER_PAGE,
        pages,
        hasPrev: currentPage > 1,
        hasNext: currentPage < totalPages,
        prevPage: currentPage - 1,
        nextPage: currentPage + 1,
        prevUrl: `${baseUrl}?page=${currentPage - 1}${searchParam}`,
        nextUrl: `${baseUrl}?page=${currentPage + 1}${searchParam}`,
        pageUrl: (page) => `${baseUrl}?page=${page}${searchParam}`,
        search,
    };
}
exports.userController = {
    // List all users with pagination and search
    async index(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const search = req.query.search || '';
            const skip = (page - 1) * ITEMS_PER_PAGE;
            const queryBuilder = userRepo().createQueryBuilder('user')
                .leftJoinAndSelect('user.department', 'department')
                .orderBy('user.createdAt', 'DESC')
                .skip(skip)
                .take(ITEMS_PER_PAGE);
            let countQuery = userRepo().createQueryBuilder('user');
            if (search.trim()) {
                const searchTerm = `%${search.trim().toLowerCase()}%`;
                queryBuilder.where('LOWER(user.fullName) LIKE :search OR LOWER(user.email) LIKE :search OR LOWER(user.role) LIKE :search', { search: searchTerm });
                countQuery = countQuery.where('LOWER(user.fullName) LIKE :search OR LOWER(user.email) LIKE :search OR LOWER(user.role) LIKE :search', { search: searchTerm });
            }
            const [users, totalItems] = await Promise.all([
                queryBuilder.getMany(),
                countQuery.getCount(),
            ]);
            res.render('users/index', {
                title: 'Users',
                users,
                activeMenu: 'users',
                pagination: buildPagination(totalItems, page, '/users', search),
            });
        }
        catch (error) {
            console.error('Error fetching users:', error);
            res.redirect('/?error=Failed to load users');
        }
    },
    // Show create form
    async create(req, res) {
        try {
            const departments = await departmentRepo().find({ order: { name: 'ASC' } });
            res.render('users/form', {
                title: 'Create User',
                user: null,
                departments,
                activeMenu: 'users',
            });
        }
        catch (error) {
            console.error('Error loading form:', error);
            res.redirect('/users?error=Failed to load form');
        }
    },
    // Store new user
    async store(req, res) {
        try {
            const { fullName, email, role, status, departmentId, password } = req.body;
            if (!fullName || fullName.trim() === '') {
                return res.redirect('/users/create?error=Full name is required');
            }
            if (!email || email.trim() === '') {
                return res.redirect('/users/create?error=Email is required');
            }
            if (!role) {
                return res.redirect('/users/create?error=Role is required');
            }
            if (!status) {
                return res.redirect('/users/create?error=Status is required');
            }
            const hashedPassword = password
                ? await bcryptjs_1.default.hash(password, 10)
                : await bcryptjs_1.default.hash('password123', 10);
            const user = userRepo().create({
                fullName: fullName.trim(),
                email: email.trim(),
                role,
                status,
                password: hashedPassword,
                departmentId: departmentId ? parseInt(departmentId) : null,
            });
            await userRepo().save(user);
            res.redirect('/users?success=User created successfully');
        }
        catch (error) {
            console.error('Error creating user:', error);
            const errorMsg = error.message?.includes('UNIQUE constraint')
                ? 'Email already exists'
                : (error.message || 'Failed to create user');
            res.redirect(`/users/create?error=${encodeURIComponent(errorMsg)}`);
        }
    },
    // Show edit form
    async edit(req, res) {
        try {
            const id = parseInt(req.params.id);
            if (isNaN(id)) {
                return res.redirect('/users?error=Invalid user ID');
            }
            const user = await userRepo().findOne({
                where: { id },
                relations: ['department'],
            });
            if (!user) {
                return res.redirect('/users?error=User not found');
            }
            const departments = await departmentRepo().find({ order: { name: 'ASC' } });
            res.render('users/form', {
                title: 'Edit User',
                user,
                departments,
                activeMenu: 'users',
            });
        }
        catch (error) {
            console.error('Error fetching user:', error);
            res.redirect('/users?error=Failed to load user');
        }
    },
    // Update user
    async update(req, res) {
        try {
            const id = parseInt(req.params.id);
            if (isNaN(id)) {
                return res.redirect('/users?error=Invalid user ID');
            }
            const { fullName, email, role, status, departmentId, password } = req.body;
            if (!fullName || fullName.trim() === '') {
                return res.redirect(`/users/${id}/edit?error=Full name is required`);
            }
            if (!email || email.trim() === '') {
                return res.redirect(`/users/${id}/edit?error=Email is required`);
            }
            if (!role) {
                return res.redirect(`/users/${id}/edit?error=Role is required`);
            }
            if (!status) {
                return res.redirect(`/users/${id}/edit?error=Status is required`);
            }
            const user = await userRepo().findOneBy({ id });
            if (!user) {
                return res.redirect('/users?error=User not found');
            }
            const updateData = {
                fullName: fullName.trim(),
                email: email.trim(),
                role,
                status,
                departmentId: departmentId ? parseInt(departmentId) : null,
            };
            if (password && password.trim() !== '') {
                updateData.password = await bcryptjs_1.default.hash(password, 10);
            }
            await userRepo().update(id, updateData);
            res.redirect('/users?success=User updated successfully');
        }
        catch (error) {
            console.error('Error updating user:', error);
            const errorMsg = error.message?.includes('UNIQUE constraint')
                ? 'Email already exists'
                : (error.message || 'Failed to update user');
            res.redirect(`/users/${req.params.id}/edit?error=${encodeURIComponent(errorMsg)}`);
        }
    },
    // Delete user
    async destroy(req, res) {
        try {
            const id = parseInt(req.params.id);
            if (isNaN(id)) {
                return res.redirect('/users?error=Invalid user ID');
            }
            const user = await userRepo().findOneBy({ id });
            if (!user) {
                return res.redirect('/users?error=User not found');
            }
            if (req.session.userId === id) {
                return res.redirect('/users?error=Cannot delete your own account');
            }
            await userRepo().delete(id);
            res.redirect('/users?success=User deleted successfully');
        }
        catch (error) {
            console.error('Error deleting user:', error);
            const errorMsg = error.message || 'Failed to delete user';
            res.redirect(`/users?error=${encodeURIComponent(errorMsg)}`);
        }
    },
};
//# sourceMappingURL=userController.js.map