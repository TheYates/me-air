import { Request, Response } from 'express';
import db from '../database/db';

export const dashboardController = {
  async getStats(req: Request, res: Response) {
    try {
      // Get total equipment count
      const [{ total }] = await db('equipment')
        .count('* as total');

      // Get equipment under maintenance
      const [{ maintenance }] = await db('equipment')
        .where('status', 'maintenance')
        .count('* as maintenance');

      // Remove warranty expiring check since we don't have that field
      const warrantyExpiring = 0;  // Placeholder until we add warranty tracking

      // Get equipment due for service
      const [{ serviceDue }] = await db('equipment')
        .where('status', 'maintenance')
        .count('* as serviceDue');

      // Get equipment count by department
      const equipmentByDepartment = await db('equipment')
        .select('departments.name as department')
        .count('equipment.id as count')
        .leftJoin('departments', 'equipment.department_id', 'departments.id')
        .groupBy('departments.name')
        .orderBy('count', 'desc');

      // Add pagination for recent activities
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const offset = (page - 1) * limit;

      const recentActivities = await db('equipment')
        .select(
          'equipment.id',
          'equipment.status as type',
          'equipment.name as equipment_name',
          'equipment.updated_at as date',
          'departments.name as department_name'
        )
        .leftJoin('departments', 'equipment.department_id', 'departments.id')
        .orderBy('equipment.updated_at', 'desc')
        .limit(5)
        .then(records => records.map(record => ({
          id: record.id,
          type: record.type,
          description: `${record.equipment_name} (${record.department_name}) status changed to ${record.type}`,
          date: record.date
        })));

      // Get total count for pagination
      const [{ total_activities }] = await db('equipment')
        .count('* as total_activities');

      // Get equipment status breakdown
      const statusBreakdown = await db('equipment')
        .select('status')
        .count('* as count')
        .groupBy('status')
        .then(results => results.reduce((acc, curr) => ({
          ...acc,
          [curr.status || 'unknown']: Number(curr.count)
        }), {}));

      // Get total equipment value
      const [{ total_value }] = await db('equipment')
        .sum('purchase_cost as total_value');

      // Get average equipment age
      const averageAge = await db('equipment')
        .whereNotNull('year_of_manufacture')
        .avg('year_of_manufacture as avg_year')
        .then(([result]) => result.avg_year ? 
          new Date().getFullYear() - Number(result.avg_year) : 
          null
        );

      // Replace statusBreakdown with upcomingMaintenance
      const upcomingMaintenance = await db('equipment')
        .select(
          'equipment.id as equipment_id',
          'equipment.name as equipment_name',
          'equipment.updated_at as last_service',
          db.raw('DATE_ADD(updated_at, INTERVAL 30 DAY) as due_date')
        )
        .where('status', 'operational')  // Only show operational equipment
        .whereNotNull('updated_at')
        .orderBy('updated_at', 'desc')
        .limit(5);

      res.json({
        totalEquipment: Number(total),
        underMaintenance: Number(maintenance),
        warrantyExpiring,
        serviceDue: Number(serviceDue),
        equipmentByDepartment,
        recentActivities,
        statusBreakdown,
        equipmentValue: Number(total_value) || 0,
        averageEquipmentAge: averageAge,
        upcomingMaintenance,
        pagination: {
          total: Number(total_activities),
          page,
          limit
        }
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      res.status(500).json({ error: 'Failed to fetch dashboard stats' });
    }
  }
}; 