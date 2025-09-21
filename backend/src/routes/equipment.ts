import { Router } from 'express';
import { equipmentController } from '../controllers/equipment.controller';
import { upload } from '../middleware/upload';

const router = Router();

router.get('/', equipmentController.list);
router.get('/:id', equipmentController.getById);
router.get('/:id/maintenance', equipmentController.getMaintenanceRecords);
router.post('/', upload.single('photo'), equipmentController.create);
router.put('/:id', upload.single('photo'), equipmentController.update);
router.patch('/:id/status', equipmentController.updateStatus);
router.delete('/:id', equipmentController.delete);

export default router; 