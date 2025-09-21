import { Router } from 'express';
import { maintenanceTypesController } from '../controllers/maintenance-types';

const router = Router();

router.get('/', maintenanceTypesController.list);
router.post('/', maintenanceTypesController.create);
router.put('/:id', maintenanceTypesController.update);
router.delete('/:id', maintenanceTypesController.delete);

export default router; 