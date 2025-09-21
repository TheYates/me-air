import { Request, Response } from 'express'
import { db } from '../database'
import { z } from 'zod'
import { activityService } from '../services/activity.service'

const maintenanceSchema = z.object({
  equipmentId: z.number(),
  date: z.string(),
  type: z.enum(['preventive', 'repair', 'calibration', 'inspection']),
  technician: z.string(),
  duration: z.number(),
  status: z.enum(['scheduled', 'in-progress', 'completed', 'cancelled']),
  notes: z.string().optional(),
})

export const maintenanceController = {
  async list(req: Request, res: Response) {
    try {
      const { month, department } = req.query

      const query = db('maintenance')
        .join('equipment', 'maintenance.equipment_id', 'equipment.id')
        .join('departments', 'equipment.department_id', 'departments.id')
        .select(
          'maintenance.*',
          'equipment.name as equipment_name',
          'equipment.tag_number',
          'departments.name as department'
        )

      if (month) {
        query.whereRaw('DATE_FORMAT(maintenance.date, "%Y-%m") = ?', [month])
      }

      if (department) {
        query.where('departments.name', department)
      }

      const maintenance = await query.orderBy('maintenance.date')
      res.json(maintenance)
    } catch (error) {
      console.error('Error fetching maintenance:', error)
      res.status(500).json({ error: 'Failed to fetch maintenance' })
    }
  },

  async create(req: Request, res: Response) {
    try {
      const [maintenance] = await db('maintenance').insert(req.body).returning('*')
      
      await activityService.logActivity({
        type: 'maintenance_scheduled',
        description: `Scheduled maintenance for equipment ID: ${maintenance.equipment_id}`,
        equipment_id: maintenance.equipment_id
      })

      res.json(maintenance)
    } catch (error) {
      res.status(500).json({ error: 'Failed to create maintenance record' })
    }
  },

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params
      const data = maintenanceSchema.partial().parse(req.body)

      await db('maintenance')
        .where({ id })
        .update({
          ...data,
          ...(data.date && { date: new Date(data.date) }),
          updated_at: new Date(),
        })

      const maintenance = await db('maintenance')
        .join('equipment', 'maintenance.equipment_id', 'equipment.id')
        .join('departments', 'equipment.department_id', 'departments.id')
        .select(
          'maintenance.*',
          'equipment.name as equipment_name',
          'equipment.tag_number',
          'departments.name as department'
        )
        .where('maintenance.id', id)
        .first()

      if (req.body.status === 'completed') {
        await activityService.logActivity({
          type: 'maintenance_completed',
          description: `Completed maintenance for equipment ID: ${maintenance.equipment_id}`,
          equipment_id: maintenance.equipment_id
        })
      }

      if (!maintenance) {
        return res.status(404).json({ error: 'Maintenance record not found' })
      }

      res.json(maintenance)
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors })
      }
      console.error('Error updating maintenance:', error)
      res.status(500).json({ error: 'Failed to update maintenance record' })
    }
  },

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      
      // Get the maintenance record before deletion to log details
      const maintenance = await db('maintenance')
        .join('equipment', 'maintenance.equipment_id', 'equipment.id')
        .select('maintenance.*', 'equipment.name as equipment_name')
        .where('maintenance.id', id)
        .first();
      
      if (!maintenance) {
        return res.status(404).json({ error: 'Maintenance record not found' });
      }
      
      const deleted = await db('maintenance').where({ id }).delete();

      // Log the maintenance cancellation
      await activityService.logActivity({
        type: 'maintenance_cancelled',
        description: `Cancelled maintenance for equipment: ${maintenance.equipment_name}`,
        equipment_id: maintenance.equipment_id
      });

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting maintenance:', error);
      res.status(500).json({ error: 'Failed to delete maintenance record' });
    }
  },

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      
      // Return early if the ID is not numeric
      if (id === 'history' || id === 'requests') {
        return res.status(404).json({ error: 'Invalid maintenance ID' });
      }

      const maintenance = await db('maintenance')
        .join('equipment', 'maintenance.equipment_id', 'equipment.id')
        .join('departments', 'equipment.department_id', 'departments.id')
        .select(
          'maintenance.*',
          'equipment.name as equipment_name',
          'equipment.tag_number',
          'departments.name as department'
        )
        .where('maintenance.id', id)
        .first();

      if (!maintenance) {
        return res.status(404).json({ error: 'Maintenance record not found' });
      }

      res.json(maintenance);
    } catch (error) {
      console.error('Error fetching maintenance:', error);
      res.status(500).json({ error: 'Failed to fetch maintenance record' });
    }
  },

  async listHistory(req: Request, res: Response) {
    try {
      console.log('Fetching maintenance history...');
      
      const history = await db('maintenance')
        .join('equipment', 'maintenance.equipment_id', 'equipment.id')
        .join('departments', 'equipment.department_id', 'departments.id')
        .select(
          'maintenance.*',
          'equipment.name as equipment_name',
          'equipment.tag_number',
          'departments.name as department'
        )
        .orderBy('maintenance.date', 'desc');

      console.log('History results:', history);
      
      res.json(history);
    } catch (error) {
      console.error('Error fetching maintenance history:', error);
      res.status(500).json({ error: 'Failed to fetch maintenance history' });
    }
  },

  async listRequests(req: Request, res: Response) {
    try {
      const requests = await db('maintenance')
        .join('equipment', 'maintenance.equipment_id', 'equipment.id')
        .join('departments', 'equipment.department_id', 'departments.id')
        .select(
          'maintenance.*',
          'equipment.name as equipment_name',
          'equipment.tag_number',
          'departments.name as department'
        )
        .whereIn('maintenance.status', ['requested', 'approved', 'rejected'])
        .orderBy('maintenance.date', 'desc');

      res.json(requests);
    } catch (error) {
      console.error('Error fetching maintenance requests:', error);
      res.status(500).json({ error: 'Failed to fetch maintenance requests' });
    }
  },

  async upcoming(req: Request, res: Response) {
    try {
      console.log('Fetching upcoming maintenance...');
      const query = db('maintenance')
        .select(
          'maintenance.id',
          'equipment.name as equipment_name',
          db.raw('DATE_FORMAT(maintenance.date, "%Y-%m-%d") as due_date'),
          'equipment.id as equipment_id',
          'maintenance.type',
          'equipment.tag_number',
          'departments.name as department'
        )
        .join('equipment', 'equipment.id', 'maintenance.equipment_id')
        .join('departments', 'departments.id', 'equipment.department_id')
        .where('maintenance.date', '>=', new Date())
        .where('maintenance.status', 'scheduled')
        .orderBy('maintenance.date', 'asc')
        .limit(5);

      const maintenance = await query;
      res.json(maintenance);
    } catch (error) {
      console.error('Error fetching upcoming maintenance:', error);
      res.status(500).json({ error: 'Failed to fetch upcoming maintenance' });
    }
  }
} 