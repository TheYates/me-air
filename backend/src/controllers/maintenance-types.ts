import { Request, Response } from 'express';
import db from '../database/db';

export const maintenanceTypesController = {
  async list(req: Request, res: Response) {
    try {
      const types = await db('maintenance_types')
        .select('*')
        .orderBy('name');
      res.json(types);
    } catch (error) {
      console.error('Error fetching maintenance types:', error);
      res.status(500).json({ error: 'Failed to fetch maintenance types' });
    }
  },

  async create(req: Request, res: Response) {
    try {
      const [id] = await db('maintenance_types')
        .insert(req.body);
      const type = await db('maintenance_types')
        .where({ id })
        .first();
      res.status(201).json(type);
    } catch (error) {
      console.error('Error creating maintenance type:', error);
      res.status(500).json({ error: 'Failed to create maintenance type' });
    }
  },

  async update(req: Request, res: Response) {
    try {
      await db('maintenance_types')
        .where({ id: req.params.id })
        .update(req.body);
      
      const updated = await db('maintenance_types')
        .where({ id: req.params.id })
        .first();

      if (!updated) {
        return res.status(404).json({ error: 'Maintenance type not found' });
      }

      res.json(updated);
    } catch (error) {
      console.error('Error updating maintenance type:', error);
      res.status(500).json({ error: 'Failed to update maintenance type' });
    }
  },

  async delete(req: Request, res: Response) {
    try {
      const deleted = await db('maintenance_types')
        .where({ id: req.params.id })
        .delete();

      if (!deleted) {
        return res.status(404).json({ error: 'Maintenance type not found' });
      }

      res.status(204).json({ success: true });
    } catch (error) {
      console.error('Error deleting maintenance type:', error);
      res.status(500).json({ error: 'Failed to delete maintenance type' });
    }
  },
}; 