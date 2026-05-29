"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dashboardController = void 0;
const database_1 = require("../config/database");
const User_1 = require("../entities/User");
const Department_1 = require("../entities/Department");
const userRepo = () => database_1.AppDataSource.getRepository(User_1.User);
const departmentRepo = () => database_1.AppDataSource.getRepository(Department_1.Department);
exports.dashboardController = {
    async index(req, res) {
        const userCount = await userRepo().count();
        const departmentCount = await departmentRepo().count();
        const activeUsers = await userRepo().count({ where: { status: 'active' } });
        const recentUsers = await userRepo().find({
            relations: ['department'],
            order: { createdAt: 'DESC' },
            take: 5,
        });
        res.render('dashboard', {
            title: 'Dashboard',
            activeMenu: 'dashboard',
            stats: {
                users: userCount,
                departments: departmentCount,
                activeUsers,
            },
            recentUsers,
        });
    },
};
//# sourceMappingURL=dashboardController.js.map