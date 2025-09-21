import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('activities', (table) => {
    table.increments('id').primary();
    table.enum('type', ['maintenance', 'warning', 'error', 'info']).notNullable();
    table.string('description').notNullable();
    table.timestamp('date').defaultTo(knex.fn.now()).notNullable();
    table.integer('equipment_id').unsigned().references('id').inTable('equipment').onDelete('CASCADE');
    table.integer('department_id').unsigned().references('id').inTable('departments').onDelete('CASCADE');
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('activities');
} 