import { Request, Response } from 'express';
import multer from 'multer';
import db from '../database/db';
import { z } from 'zod';
import { activityService } from '../services/activity.service';

// Schema validation
const equipmentSchema = z.object({
  name: z.string().min(2),
  manufacturer: z.string().min(2),
  country_of_origin: z.string().optional(),
  year_of_manufacture: z.number().optional(),
  date_of_installation: z.string().optional(),
  tag_number: z.string(),
  owner: z.string().optional(),
  maintained_by: z.string().optional(),
  warranty_info: z.string().optional(),
  department_id: z.number(),
  sub_unit: z.string().optional(),
  model: z.string().optional(),
  mfg_number: z.string().optional(),
  serial_number: z.string(),
  purchase_type: z.enum(['purchase', 'lease', 'rental']),
  purchase_date: z.string().optional(),
  purchase_cost: z.number().optional(),
  lease_id: z.string().optional(),
  has_service_contract: z.boolean().default(false),
  service_organization: z.string().optional(),
  service_types: z.array(z.string()).optional(),
});

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: 'uploads/equipment',
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    cb(null, `${file.fieldname}-${uniqueSuffix}`);
  }
});

const upload = multer({ storage });

// Add this helper function at the top of the file
const parseServiceTypes = (serviceTypes: any): string[] => {
  if (!serviceTypes) return [];
  if (Array.isArray(serviceTypes)) return serviceTypes;
  if (typeof serviceTypes === 'string') {
    try {
      return JSON.parse(serviceTypes);
    } catch {
      return serviceTypes.split(',').map(s => s.trim()).filter(Boolean);
    }
  }
  return [];
};

export const equipmentController = {
  async list(req: Request, res: Response) {
    try {
      const { search, department, status, page = 1, limit = 10 } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      // First, let's debug the query building
      

      let query = db('equipment')
        .select(
          'equipment.*',
          'departments.name as department_name'
        )
        .leftJoin('departments', 'equipment.department_id', 'departments.id');

      

      if (search) {
        query = query.where((builder) => {
          builder
            .whereILike('equipment.name', `%${search}%`)
            .orWhereILike('equipment.tag_number', `%${search}%`)
            .orWhereILike('equipment.serial_number', `%${search}%`);
        });
      }

      if (department) {
        query = query.where('equipment.department_id', department);
      }

      if (status) {
        query = query.where('equipment.status', status);
      }

      try {
        // Execute count query first
        const countResult = await db('equipment').count('* as count').first();
        

        // Then execute main query
        const data = await query
          .orderBy('equipment.created_at', 'desc')
          .limit(Number(limit))
          .offset(offset);
        

        // Transform data
        const transformedData = data.map(item => ({
          ...item,
          service_types: parseServiceTypes(item.service_types)
        }));

        res.json({
          data: transformedData,
          total: countResult?.count || 0,
          page: Number(page),
          limit: Number(limit)
        });
      } catch (queryError) {
        console.error('Database query error:', queryError);
        throw queryError;
      }
    } catch (error) {
      console.error('Error in list method:', error);
      res.status(500).json({ 
        error: 'Failed to fetch equipment',
        details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
      });
    }
  },

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const equipment = await db('equipment')
        .select('equipment.*', 'departments.name as department_name')
        .leftJoin('departments', 'equipment.department_id', 'departments.id')
        .where('equipment.id', id)
        .first();

      if (!equipment) {
        return res.status(404).json({ error: 'Equipment not found' });
      }

      if (equipment.service_types && typeof equipment.service_types === 'string') {
        equipment.service_types = JSON.parse(equipment.service_types);
      }

      res.json(equipment);
    } catch (error) {
      console.error('Error fetching equipment:', error);
      res.status(500).json({ error: 'Failed to fetch equipment' });
    }
  },

  async create(req: Request, res: Response) {
    try {
      // Format the data
      const data = {
        ...req.body,
        has_service_contract: req.body.has_service_contract === 'true' ? 1 : 0,
        purchase_date: req.body.purchase_date ? new Date(req.body.purchase_date).toISOString().split('T')[0] : null,
        date_of_installation: req.body.date_of_installation ? new Date(req.body.date_of_installation).toISOString().split('T')[0] : null,
        service_types: req.body.service_types ? JSON.stringify(req.body.service_types.split(',')) : null
      };

      // Insert and get the ID
      const [id] = await db('equipment').insert(data);
      
      // Fetch the created equipment
      const equipment = await db('equipment').where({ id }).first();
      
      await activityService.logActivity({
        type: 'equipment_added',
        description: `Added new equipment: ${equipment.name}`,
        equipment_id: equipment.id,
        department_id: equipment.department_id
      });

      res.json(equipment);
    } catch (error) {
      console.error('Error creating equipment:', error);
      res.status(500).json({ error: 'Failed to create equipment' });
    }
  },

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const validatedData = equipmentSchema.partial().parse({
        ...req.body,
        department_id: req.body.department_id ? Number(req.body.department_id) : undefined,
        year_of_manufacture: req.body.year_of_manufacture ? Number(req.body.year_of_manufacture) : undefined,
        purchase_cost: req.body.purchase_cost ? Number(req.body.purchase_cost) : undefined,
        has_service_contract: req.body.has_service_contract === 'true',
        service_types: req.body.service_types ? req.body.service_types.split(',') : undefined
      });

      await db('equipment')
        .where({ id })
        .update({
          ...validatedData,
          ...(req.file && { photo_url: req.file.path }),
          ...(validatedData.service_types && { service_types: JSON.stringify(validatedData.service_types) }),
          ...(req.body.date_of_installation && { date_of_installation: new Date(req.body.date_of_installation).toISOString().split('T')[0] }),
          updated_at: new Date()
        });

      const equipment = await db('equipment')
        .select('equipment.*', 'departments.name as department_name')
        .leftJoin('departments', 'equipment.department_id', 'departments.id')
        .where('equipment.id', id)
        .first();

      if (!equipment) {
        return res.status(404).json({ error: 'Equipment not found' });
      }

      // Log the equipment update
      await activityService.logActivity({
        type: 'equipment_updated',
        description: `Updated equipment details: ${equipment.name} (${equipment.tag_number})`,
        equipment_id: equipment.id,
        department_id: equipment.department_id
      });

      res.json(equipment);
    } catch (error) {
      console.error('Error updating equipment:', error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: 'Validation error', details: error.errors });
      } else {
        res.status(500).json({ error: 'Failed to update equipment' });
      }
    }
  },

  async updateStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      await db('equipment')
        .where({ id })
        .update({ status });

      const equipment = await db('equipment')
        .select('equipment.*', 'departments.name as department_name')
        .leftJoin('departments', 'equipment.department_id', 'departments.id')
        .where('equipment.id', id)
        .first();

      // Log the status change
      await activityService.logActivity({
        type: 'equipment_updated',
        description: `Equipment ${equipment.name} (${equipment.tag_number}) status changed to ${status}`,
        equipment_id: equipment.id,
        department_id: equipment.department_id
      });

      res.json({ message: 'Status updated successfully' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update status' });
    }
  },

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const equipmentId = parseInt(id, 10);
      if (isNaN(equipmentId)) {
        return res.status(400).json({ error: 'Invalid equipment ID' });
      }

      const equipment = await db('equipment').where({ id: equipmentId }).first();
      if (!equipment) {
        return res.status(404).json({ error: 'Equipment not found' });
      }

      await db('equipment').where({ id: equipmentId }).delete();
      
      // Log the equipment deletion
      await activityService.logActivity({
        type: 'equipment_deleted',
        description: `Deleted equipment: ${equipment.name} (${equipment.tag_number})`,
        department_id: equipment.department_id
      });
      
      res.status(204).send(); // No content response
    } catch (error) {
      console.error('Error deleting equipment:', error);
      res.status(500).json({ error: 'Failed to delete equipment' });
    }
  },

  async getMaintenanceRecords(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const equipmentId = parseInt(id, 10);
      
      if (isNaN(equipmentId)) {
        return res.status(400).json({ error: 'Invalid equipment ID' });
      }
      
      const records = await db('maintenance')
        .join('equipment', 'maintenance.equipment_id', 'equipment.id')
        .join('departments', 'equipment.department_id', 'departments.id')
        .select(
          'maintenance.*',
          'equipment.name as equipment_name',
          'equipment.tag_number',
          'departments.name as department'
        )
        .where('maintenance.equipment_id', equipmentId)
        .orderBy('maintenance.date', 'desc');
      
      console.log(`Found ${records.length} maintenance records for equipment ID ${equipmentId}`);
      res.json(records);
    } catch (error) {
      console.error('Error fetching maintenance records for equipment:', error);
      res.status(500).json({ error: 'Failed to fetch maintenance records' });
    }
  }
}; 