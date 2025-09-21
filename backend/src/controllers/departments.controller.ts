import { Request, Response } from 'express';
import knex from 'knex';
import config from '../config/database';
import { activityService } from '../services/activity.service';

const db = knex(config);

db.raw('SELECT 1')
  
  .catch(err => console.error('Database connection failed:', err));

// Helper function to parse sub_units
const parseSubUnits = (subUnits: any): string[] => {
  if (!subUnits) return [];
  if (Array.isArray(subUnits)) return subUnits;
  if (typeof subUnits === 'string') {
    if (subUnits.startsWith('[')) {
      try {
        return JSON.parse(subUnits);
      } catch (e) {
        return subUnits.split(',').map(s => s.trim()).filter(Boolean);
      }
    }
    return subUnits.split(',').map(s => s.trim()).filter(Boolean);
  }
  return [];
};

export const departmentsController = {
  async create(req: Request, res: Response) {
    try {
      console.log('Request body:', req.body); // Debug log
      const {
        name,
        description,
        manager,
        contact_number,
        email,
        sub_units
      } = req.body;

      console.log('Parsed data:', { // Debug log
        name,
        description,
        manager,
        contact_number,
        email,
        sub_units
      });

      const [id] = await db('departments').insert({
        name,
        description,
        manager,
        contact_number,
        email,
        sub_units: JSON.stringify(sub_units), // Convert array to JSON string for storage
      }).returning('*');

      const department = await db('departments').where({ id }).first();

      await activityService.logActivity({
        type: 'department_created',
        description: `New department created: ${department.name}`,
        department_id: department.id
      });

      console.log('Created department:', department); // Debug log
      res.status(201).json(department);
    } catch (error) {
      console.error('Error details:', error);
      if (error instanceof Error) {
        res.status(500).json({ error: 'Failed to create department', details: error.message });
      } else {
        res.status(500).json({ error: 'Failed to create department', details: 'Unknown error occurred' });
      }
    }
  },

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const oldDepartment = await db('departments').where({ id }).first();
      const {
        name,
        description,
        manager,
        contact_number,
        email,
        sub_units
      } = req.body;

      await db('departments')
        .where({ id })
        .update({
          name,
          description,
          manager,
          contact_number,
          email,
          sub_units: JSON.stringify(sub_units),
          updated_at: db.fn.now()
        })
        .returning('*');

      const department = await db('departments').where({ id }).first();

      await activityService.logActivity({
        type: 'department_updated',
        description: `Department "${oldDepartment.name}" renamed to "${department.name}"`,
        department_id: department.id
      });

      res.json(department);
    } catch (error) {
      console.error('Error updating department:', error);
      res.status(500).json({ error: 'Failed to update department' });
    }
  },

  async list(req: Request, res: Response) {
    try {
      const { search } = req.query;
      
      let query = db('departments').select('*');

      if (search) {
        query = query.whereILike('name', `%${search}%`);
      }

      const departments = await query.orderBy('name', 'asc');
      res.json(departments);
    } catch (error) {
      console.error('Error fetching departments:', error);
      res.status(500).json({ error: 'Failed to fetch departments' });
    }
  },

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const department = await db('departments').where({ id }).first();
      
      if (!department) {
        return res.status(404).json({ error: 'Department not found' });
      }
      
      await db('departments').where({ id }).delete();
      
      await activityService.logActivity({
        type: 'department_deleted',
        description: `Department deleted: ${department.name}`
      });
      
      res.json({ message: 'Department deleted successfully' });
    } catch (error: any) {
      if (error.code === 'ER_ROW_IS_REFERENCED_2') {
        res.status(400).json({
          error: 'Cannot delete department because it has equipment assigned to it'
        });
      } else {
        console.error('Error deleting department:', error);
        res.status(500).json({
          error: 'Failed to delete department'
        });
      }
    }
  },

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const department = await db('departments')
        .where({ id })
        .first();
      
      if (!department) {
        return res.status(404).json({ error: 'Department not found' });
      }

      department.sub_units = parseSubUnits(department.sub_units);
      res.json(department);
    } catch (error) {
      console.error('Error fetching department:', error);
      res.status(500).json({ error: 'Failed to fetch department' });
    }
  },
 
  // ... other controller methods
}; 