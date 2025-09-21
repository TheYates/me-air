import { db } from '../database'

interface ActivityLog {
  type: 'maintenance' | 'warning' | 'error' | 'info' | 
        'equipment_added' | 'equipment_updated' | 'equipment_deleted' | 
        'maintenance_scheduled' | 'maintenance_completed' | 'maintenance_cancelled' |
        'maintenance_requested' | 'maintenance_approved' | 'maintenance_rejected' |
        'department_created' | 'department_updated' | 'department_deleted';
  description: string;
  equipment_id?: number;
  department_id?: number;
  date?: Date;
}

export const activityService = {
  async logActivity(activity: ActivityLog) {
    try {
      // Convert custom activity types to standard types for the database
      let type: 'maintenance' | 'warning' | 'error' | 'info' = 'info';
      
      if (activity.type.startsWith('equipment_')) {
        // Equipment related activities
        if (activity.type === 'equipment_deleted') {
          type = 'warning';
        } else {
          type = 'info';
        }
      } else if (activity.type.startsWith('maintenance_')) {
        // Maintenance related activities
        type = 'maintenance';
      } else if (activity.type.startsWith('department_')) {
        // Department related activities
        type = 'info';
      }
      
      // Ensure the activity has a date
      const date = activity.date || new Date();
      
      await db('activities').insert({
        type,
        description: activity.description,
        equipment_id: activity.equipment_id,
        department_id: activity.department_id,
        date
      });
      
      console.log(`Activity logged: ${activity.description}`);
    } catch (error) {
      console.error('Error logging activity:', error);
    }
  }
} 