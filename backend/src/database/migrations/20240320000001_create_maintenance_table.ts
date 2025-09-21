import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('maintenance', (table) => {
    table.increments('id').primary();
    table.integer('equipment_id').unsigned().notNullable();
    table.datetime('date').notNullable();
    table.enum('type', ['preventive', 'repair', 'calibration', 'inspection']).notNullable();
    table.string('technician').notNullable();
    table.integer('duration').notNullable(); // in minutes
    table.enum('status', ['scheduled', 'in-progress', 'completed', 'cancelled']).notNullable();
    table.text('notes');
    table.timestamps(true, true);

    table.foreign('equipment_id')
      .references('id')
      .inTable('equipment')
      .onDelete('CASCADE');

    table.index('date');
    table.index('equipment_id');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable('maintenance');
} 