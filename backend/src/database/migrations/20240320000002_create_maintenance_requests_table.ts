import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('maintenance_requests', (table) => {
    table.increments('id').primary();
    table.integer('equipment_id').unsigned().notNullable();
    table.string('requested_by').notNullable();
    table.datetime('requested_date').notNullable().defaultTo(knex.fn.now());
    table.enum('type', ['preventive', 'repair', 'calibration', 'inspection']).notNullable();
    table.enum('priority', ['low', 'medium', 'high']).notNullable();
    table.text('description').notNullable();
    table.enum('status', ['pending', 'approved', 'rejected']).notNullable().defaultTo('pending');
    table.string('approved_by');
    table.datetime('approved_date');
    table.text('notes');
    table.timestamps(true, true);

    table.foreign('equipment_id')
      .references('id')
      .inTable('equipment')
      .onDelete('CASCADE');

    table.index('equipment_id');
    table.index('requested_date');
    table.index('status');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable('maintenance_requests');
} 