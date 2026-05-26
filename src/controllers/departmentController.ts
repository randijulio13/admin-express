import { Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { Department } from '../entities/Department';

const departmentRepo = () => AppDataSource.getRepository(Department);

export const departmentController = {
  // List all departments
  async index(req: Request, res: Response) {
    try {
      const departments = await departmentRepo().find({
        order: { createdAt: 'DESC' },
      });
      res.render('departments/index', {
        title: 'Departments',
        departments,
        activeMenu: 'departments',
      });
    } catch (error: any) {
      console.error('Error fetching departments:', error);
      res.redirect('/?error=Failed to load departments');
    }
  },

  // Show create form
  async create(req: Request, res: Response) {
    res.render('departments/form', {
      title: 'Create Department',
      department: null,
      activeMenu: 'departments',
    });
  },

  // Store new department
  async store(req: Request, res: Response) {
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
    } catch (error: any) {
      console.error('Error creating department:', error);
      const errorMsg = error.message || 'Failed to create department';
      res.redirect(`/departments/create?error=${encodeURIComponent(errorMsg)}`);
    }
  },

  // Show edit form
  async edit(req: Request, res: Response) {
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
    } catch (error: any) {
      console.error('Error fetching department:', error);
      res.redirect('/departments?error=Failed to load department');
    }
  },

  // Update department
  async update(req: Request, res: Response) {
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
    } catch (error: any) {
      console.error('Error updating department:', error);
      const errorMsg = error.message || 'Failed to update department';
      res.redirect(`/departments/${req.params.id}/edit?error=${encodeURIComponent(errorMsg)}`);
    }
  },

  // Delete department
  async destroy(req: Request, res: Response) {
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
    } catch (error: any) {
      console.error('Error deleting department:', error);
      const errorMsg = error.message || 'Failed to delete department';
      res.redirect(`/departments?error=${encodeURIComponent(errorMsg)}`);
    }
  },
};
