import { Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { Department } from '../entities/Department';

const userRepo = () => AppDataSource.getRepository(User);
const departmentRepo = () => AppDataSource.getRepository(Department);

export const dashboardController = {
  async index(req: Request, res: Response) {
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
