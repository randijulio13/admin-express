import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { Department } from '../entities/Department';

const userRepo = () => AppDataSource.getRepository(User);
const departmentRepo = () => AppDataSource.getRepository(Department);

export const userController = {
  // List all users
  async index(req: Request, res: Response) {
    try {
      const users = await userRepo().find({
        relations: ['department'],
        order: { createdAt: 'DESC' },
      });
      res.render('users/index', {
        title: 'Users',
        users,
        activeMenu: 'users',
      });
    } catch (error: any) {
      console.error('Error fetching users:', error);
      res.redirect('/?error=Failed to load users');
    }
  },

  // Show create form
  async create(req: Request, res: Response) {
    try {
      const departments = await departmentRepo().find({ order: { name: 'ASC' } });
      res.render('users/form', {
        title: 'Create User',
        user: null,
        departments,
        activeMenu: 'users',
      });
    } catch (error: any) {
      console.error('Error loading form:', error);
      res.redirect('/users?error=Failed to load form');
    }
  },

  // Store new user
  async store(req: Request, res: Response) {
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
        ? await bcrypt.hash(password, 10) 
        : await bcrypt.hash('password123', 10); // Default password if not provided
      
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
    } catch (error: any) {
      console.error('Error creating user:', error);
      const errorMsg = error.message?.includes('UNIQUE constraint') 
        ? 'Email already exists' 
        : (error.message || 'Failed to create user');
      res.redirect(`/users/create?error=${encodeURIComponent(errorMsg)}`);
    }
  },

  // Show edit form
  async edit(req: Request, res: Response) {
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
    } catch (error: any) {
      console.error('Error fetching user:', error);
      res.redirect('/users?error=Failed to load user');
    }
  },

  // Update user
  async update(req: Request, res: Response) {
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
      
      const updateData: any = {
        fullName: fullName.trim(),
        email: email.trim(),
        role,
        status,
        departmentId: departmentId ? parseInt(departmentId) : null,
      };

      // Only update password if provided
      if (password && password.trim() !== '') {
        updateData.password = await bcrypt.hash(password, 10);
      }
      
      await userRepo().update(id, updateData);
      res.redirect('/users?success=User updated successfully');
    } catch (error: any) {
      console.error('Error updating user:', error);
      const errorMsg = error.message?.includes('UNIQUE constraint') 
        ? 'Email already exists' 
        : (error.message || 'Failed to update user');
      res.redirect(`/users/${req.params.id}/edit?error=${encodeURIComponent(errorMsg)}`);
    }
  },

  // Delete user
  async destroy(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.redirect('/users?error=Invalid user ID');
      }
      
      const user = await userRepo().findOneBy({ id });
      if (!user) {
        return res.redirect('/users?error=User not found');
      }
      
      // Prevent deleting yourself
      if ((req as any).session.userId === id) {
        return res.redirect('/users?error=Cannot delete your own account');
      }
      
      await userRepo().delete(id);
      res.redirect('/users?success=User deleted successfully');
    } catch (error: any) {
      console.error('Error deleting user:', error);
      const errorMsg = error.message || 'Failed to delete user';
      res.redirect(`/users?error=${encodeURIComponent(errorMsg)}`);
    }
  },
};
