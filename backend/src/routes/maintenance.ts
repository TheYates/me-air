import { Router } from 'express';
import { maintenanceController } from '../controllers/maintenance.controller';
import db from '../database/db';

const router = Router();

console.log('LOADING MAINTENANCE ROUTES');

// Test route
router.get('/test', (req, res) => {
  console.log('Hit test route');
  res.json({ message: 'Maintenance route working' });
});

// Add equipment-specific maintenance route - Make it highest priority
router.get('/equipment/:id', async (req, res) => {
  console.log('ENDPOINT CALLED: /maintenance/equipment/:id');
  try {
    const { id } = req.params;
    console.log('Raw equipment ID param:', id);
    
    const equipmentId = parseInt(id, 10);
    console.log('Parsed equipment ID:', equipmentId);
    
    if (isNaN(equipmentId)) {
      console.log('Invalid equipment ID, returning 400');
      return res.status(400).json({ error: 'Invalid equipment ID' });
    }
    
    console.log(`Looking for maintenance records for equipment ID: ${equipmentId}`);
    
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
});

// Special routes first
router.get('/history', maintenanceController.listHistory);
router.get('/requests', maintenanceController.listRequests);
router.get('/upcoming', maintenanceController.upcoming);

// Modify the main list route to handle upcoming filter
router.get('/', async (req, res) => {
  const { upcoming } = req.query;
  
  if (upcoming === 'true') {
    return maintenanceController.upcoming(req, res);
  }
  
  return maintenanceController.list(req, res);
});

// Other routes
router.post('/', maintenanceController.create);
router.get('/:id', maintenanceController.getById);
router.put('/:id', maintenanceController.update);
router.delete('/:id', maintenanceController.delete);

export default router; 