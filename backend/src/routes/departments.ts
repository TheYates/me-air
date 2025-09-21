import { Router } from 'express';
import { departmentsController } from '../controllers/departments.controller';

const router = Router();

router.get('/', departmentsController.list);
router.post('/', departmentsController.create);
router.put('/:id', departmentsController.update);
router.delete('/:id', departmentsController.delete);
router.get('/:id', departmentsController.getById);

export default router; 