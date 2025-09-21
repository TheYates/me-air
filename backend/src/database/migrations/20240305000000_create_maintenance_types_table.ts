import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('maintenance_types', (table) => {
    table.increments('id').primary();
    table.string('name').notNullable();
    table.string('color').notNullable();
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('maintenance_types');
} 