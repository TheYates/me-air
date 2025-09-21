import { Router } from 'express';
import {
  getAllSubUnits,
  getSubUnitById,
  createSubUnit,
  updateSubUnit,
  deleteSubUnit
} from '../controllers/sub-units';

const router = Router();

router.get('/', getAllSubUnits);
router.get('/:id', getSubUnitById);
router.post('/', createSubUnit);
router.put('/:id', updateSubUnit);
router.delete('/:id', deleteSubUnit);

export default router; 