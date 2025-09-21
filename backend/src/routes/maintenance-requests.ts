import { Router } from 'express';
import { maintenanceRequestsController } from '../controllers/maintenance-requests.controller';

const router = Router();

router.get('/', maintenanceRequestsController.list);
router.post('/', maintenanceRequestsController.create);
router.patch('/:id/status', maintenanceRequestsController.updateStatus);
router.delete('/:id', maintenanceRequestsController.delete);

export default router; 