import express from 'express';
import { reportsController } from '../controllers/reports.controller';

const router = express.Router();

// Make sure this exact path matches your frontend request
router.get('/equipment-inventory/preview', reportsController.getEquipmentInventory);
router.get('/maintenance-history/preview', reportsController.getMaintenanceHistory);
router.get('/department-summary/preview', reportsController.getDepartmentSummary);
router.get('/warranty-status/preview', reportsController.getWarrantyStatus);
router.get('/activities-log/preview', reportsController.getActivitiesLog);
router.get('/status-analysis/preview', reportsController.getStatusAnalysis);

// PDF export endpoints
router.get('/inventory', reportsController.generateEquipmentInventoryPDF);
router.get('/status-analysis', reportsController.generateStatusAnalysisPDF);

// CSV and Excel export endpoints
router.get('/inventory/csv', reportsController.generateEquipmentInventoryCSV);
router.get('/inventory/excel', reportsController.generateEquipmentInventoryExcel);
router.get('/status-analysis/csv', reportsController.generateStatusAnalysisCSV);
router.get('/status-analysis/excel', reportsController.generateStatusAnalysisExcel);

export default router; 