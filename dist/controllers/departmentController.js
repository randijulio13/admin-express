"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.departmentController = void 0;
const database_1 = require("../config/database");
const Department_1 = require("../entities/Department");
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
exports.departmentController = {
    // List all departments with pagination and search
    async index(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const search = req.query.search || '';
            const skip = (page - 1) * ITEMS_PER_PAGE;
            const queryBuilder = departmentRepo().createQueryBuilder('department')
                .orderBy('department.createdAt', 'DESC')
                .skip(skip)
                .take(ITEMS_PER_PAGE);
            let countQuery = departmentRepo().createQueryBuilder('department');
            if (search.trim()) {
                const searchTerm = `%${search.trim().toLowerCase()}%`;
                queryBuilder.where('LOWER(department.name) LIKE :search OR LOWER(department.description) LIKE :search OR LOWER(department.location) LIKE :search', { search: searchTerm });
                countQuery = countQuery.where('LOWER(department.name) LIKE :search OR LOWER(department.description) LIKE :search OR LOWER(department.location) LIKE :search', { search: searchTerm });
            }
            const [departments, totalItems] = await Promise.all([
                queryBuilder.getMany(),
                countQuery.getCount(),
            ]);
            res.render('departments/index', {
                title: 'Departments',
                departments,
                activeMenu: 'departments',
                pagination: buildPagination(totalItems, page, '/departments', search),
            });
        }
        catch (error) {
            console.error('Error fetching departments:', error);
            res.redirect('/?error=Failed to load departments');
        }
    },
    // Show create form
    async create(req, res) {
        res.render('departments/form', {
            title: 'Create Department',
            department: null,
            activeMenu: 'departments',
        });
    },
    // Store new department
    async store(req, res) {
        try {
            const { name, description, location } = req.body;
            if (!name || name.trim() === '') {
                return res.redirect('/departments/create?error=Department name is required');
            }
            const department = departmentRepo().create({
                name: name.trim(),
                description: description ? description.trim() : null,
                location: location ? location.trim() : null,
            });
            await departmentRepo().save(department);
            res.redirect('/departments?success=Department created successfully');
        }
        catch (error) {
            console.error('Error creating department:', error);
            const errorMsg = error.message || 'Failed to create department';
            res.redirect(`/departments/create?error=${encodeURIComponent(errorMsg)}`);
        }
    },
    // Show edit form
    async edit(req, res) {
        try {
            const id = parseInt(req.params.id);
            if (isNaN(id)) {
                return res.redirect('/departments?error=Invalid department ID');
            }
            const department = await departmentRepo().findOneBy({ id });
            if (!department) {
                return res.redirect('/departments?error=Department not found');
            }
            res.render('departments/form', {
                title: 'Edit Department',
                department,
                activeMenu: 'departments',
            });
        }
        catch (error) {
            console.error('Error fetching department:', error);
            res.redirect('/departments?error=Failed to load department');
        }
    },
    // Update department
    async update(req, res) {
        try {
            const id = parseInt(req.params.id);
            if (isNaN(id)) {
                return res.redirect('/departments?error=Invalid department ID');
            }
            const { name, description, location } = req.body;
            if (!name || name.trim() === '') {
                return res.redirect(`/departments/${id}/edit?error=Department name is required`);
            }
            const department = await departmentRepo().findOneBy({ id });
            if (!department) {
                return res.redirect('/departments?error=Department not found');
            }
            await departmentRepo().update(id, {
                name: name.trim(),
                description: description ? description.trim() : null,
                location: location ? location.trim() : null,
            });
            res.redirect('/departments?success=Department updated successfully');
        }
        catch (error) {
            console.error('Error updating department:', error);
            const errorMsg = error.message || 'Failed to update department';
            res.redirect(`/departments/${req.params.id}/edit?error=${encodeURIComponent(errorMsg)}`);
        }
    },
    // Delete department
    async destroy(req, res) {
        try {
            const id = parseInt(req.params.id);
            if (isNaN(id)) {
                return res.redirect('/departments?error=Invalid department ID');
            }
            const department = await departmentRepo().findOneBy({ id });
            if (!department) {
                return res.redirect('/departments?error=Department not found');
            }
            await departmentRepo().delete(id);
            res.redirect('/departments?success=Department deleted successfully');
        }
        catch (error) {
            console.error('Error deleting department:', error);
            const errorMsg = error.message || 'Failed to delete department';
            res.redirect(`/departments?error=${encodeURIComponent(errorMsg)}`);
        }
    },
};
//# sourceMappingURL=departmentController.js.map