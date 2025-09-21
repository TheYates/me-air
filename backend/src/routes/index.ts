import express from 'express';
import equipmentRouter from './equipment';
import departmentsRouter from './departments';
import maintenanceRouter from './maintenance';
import dashboardRouter from './dashboard';
import reportsRouter from './reports';

const router = express.Router();

router.use('/equipment', equipmentRouter);
router.use('/departments', departmentsRouter);
console.log('Registering maintenance routes...');
router.use('/maintenance', maintenanceRouter);
console.log('Maintenance routes registered');
router.use('/dashboard', dashboardRouter);
router.use('/reports', reportsRouter);

export default router; 