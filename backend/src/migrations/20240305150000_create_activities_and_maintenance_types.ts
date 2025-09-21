import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // Check if maintenance_types table exists
  const hasMaintenanceTypes = await knex.schema.hasTable('maintenance_types');
  if (!hasMaintenanceTypes) {
    await knex.schema.createTable('maintenance_types', (table) => {
      table.increments('id').primary();
      table.string('name').notNullable();
      table.string('color').notNullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
    });
  }

  // Check if activities table exists
  const hasActivities = await knex.schema.hasTable('activities');
  if (!hasActivities) {
    await knex.schema.createTable('activities', (table) => {
      table.increments('id').primary();
      table.string('type', 50).notNullable();
      table.text('description').notNullable();
      table.integer('equipment_id').unsigned();
      table.integer('department_id').unsigned();
      table.foreign('equipment_id').references('equipment.id').onDelete('SET NULL');
      table.foreign('department_id').references('departments.id').onDelete('SET NULL');
      table.timestamp('created_at').defaultTo(knex.fn.now());
    });
  }

  // Alter equipment table to support larger purchase costs
  await knex.schema.alterTable('equipment', (table) => {
    table.decimal('purchase_cost', 15, 2).alter();  // 15 digits total, 2 decimal places
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('activities');
  await knex.schema.dropTableIfExists('maintenance_types');
} 