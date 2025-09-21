import { Router } from 'express';
import {
  getAllUnits,
  getUnitById,
  createUnit,
  updateUnit,
  deleteUnit,
  getUnitSubUnits
} from '../controllers/units';

const router = Router();

router.get('/', getAllUnits);
router.get('/:id', getUnitById);
router.get('/:id/sub-units', getUnitSubUnits);
router.post('/', createUnit);
router.put('/:id', updateUnit);
router.delete('/:id', deleteUnit);

export default router; 