import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import departmentRoutes from './routes/departments';
import unitRoutes from './routes/units';
import subUnitRoutes from './routes/sub-units';
import equipmentRoutes from './routes/equipment';
import maintenanceRoutes from './routes/maintenance.routes';
import maintenanceRequestsRoutes from './routes/maintenance-requests';
import maintenanceTypesRoutes from './routes/maintenance-types';
import dashboardRoutes from './routes/dashboard';
import reportsRouter from './routes/reports';
import { errorHandler } from './middleware/error-handler';
import { db } from './database';

const app = express();
const port = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use((req, res, next) => {
  if (req.is('multipart/form-data')) {
    next();
  } else {
    express.json()(req, res, next);
  }
});
app.use('/uploads', express.static('uploads'));

// Test database connection
db.raw('SELECT 1')
  .then(() => {
    console.log('Database connection successful');
  })
  .catch((error) => {
    console.error('Database connection failed:', error);
    process.exit(1);
  });

// Routes
app.use('/api/departments', departmentRoutes);
app.use('/api/units', unitRoutes);
app.use('/api/sub-units', subUnitRoutes);
app.use('/api/equipment', equipmentRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/maintenance-requests', maintenanceRequestsRoutes);
app.use('/api/maintenance-types', maintenanceTypesRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportsRouter);

// Error handling
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

export default app; 