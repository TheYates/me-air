import knex from 'knex';
import config from '../config/database';

// Type assertion to ensure connection exists
const connection = config.connection as {
  host: string;
  port: number;
  user: string;
  database: string;
};

const db = knex(config);

// Test connection and log more details
db.raw('SELECT 1')
  .then(() => {
    
    // Test a simple query to the equipment table
    return db('equipment').select('id').limit(1);
  })
  .then((result) => {
    
  })
  .catch((err) => {
    console.error('Database error:', err);
    console.error('Connection config:', connection);
    process.exit(1);
  });

export default db; 