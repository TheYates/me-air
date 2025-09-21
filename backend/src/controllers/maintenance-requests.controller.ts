import { Request, Response } from 'express';
import { db } from '../database';
import { z } from 'zod';
import { activityService } from '../services/activity.service';

const maintenanceRequestSchema = z.object({
  equipmentId: z.number(),
  requestedBy: z.string(),
  type: z.enum(['preventive', 'repair', 'calibration', 'inspection']),
  priority: z.enum(['low', 'medium', 'high']),
  description: z.string(),
  notes: z.string().optional(),
});

export const maintenanceRequestsController = {
  async list(req: Request, res: Response) {
    try {
      const { status, department } = req.query;

      let query = db('maintenance_requests')
        .select(
          'maintenance_requests.*',
          'equipment.name as equipment_name',
          'equipment.tag_number',
          'departments.name as department_name'
        )
        .leftJoin('equipment', 'maintenance_requests.equipment_id', 'equipment.id')
        .leftJoin('departments', 'equipment.department_id', 'departments.id')
        .orderBy('maintenance_requests.requested_date', 'desc');

      if (status) {
        query = query.where('maintenance_requests.status', status);
      }

      if (department) {
        query = query.where('equipment.department_id', department);
      }

      const requests = await query;
      res.json(requests);
    } catch (error) {
      console.error('Error fetching maintenance requests:', error);
      res.status(500).json({ error: 'Failed to fetch maintenance requests' });
    }
  },

  async create(req: Request, res: Response) {
    try {
      const data = maintenanceRequestSchema.parse(req.body);
      const [id] = await db('maintenance_requests').insert({
        ...data,
        status: 'pending',
        requested_date: new Date(),
        created_at: new Date(),
        updated_at: new Date(),
      });

      const request = await db('maintenance_requests')
        .select(
          'maintenance_requests.*',
          'equipment.name as equipment_name',
          'equipment.tag_number',
          'departments.name as department_name'
        )
        .leftJoin('equipment', 'maintenance_requests.equipment_id', 'equipment.id')
        .leftJoin('departments', 'equipment.department_id', 'departments.id')
        .where('maintenance_requests.id', id)
        .first();

      res.status(201).json(request);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error('Error creating maintenance request:', error);
      res.status(500).json({ error: 'Failed to create maintenance request' });
    }
  },

  async updateStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status, approvedBy } = req.body;

      if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      const [request] = await db('maintenance_requests')
        .where({ id })
        .update({ status, approved_by: approvedBy })
        .returning('*');

      await activityService.logActivity({
        type: `maintenance_${status}` as any,
        description: `Maintenance request ${status} for equipment ID: ${request.equipment_id}`,
        equipment_id: request.equipment_id
      });

      res.json(request);
    } catch (error) {
      console.error('Error updating maintenance request:', error);
      res.status(500).json({ error: 'Failed to update maintenance request' });
    }
  },

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const deleted = await db('maintenance_requests').where({ id }).delete();

      if (!deleted) {
        return res.status(404).json({ error: 'Maintenance request not found' });
      }

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting maintenance request:', error);
      res.status(500).json({ error: 'Failed to delete maintenance request' });
    }
  },
}; 