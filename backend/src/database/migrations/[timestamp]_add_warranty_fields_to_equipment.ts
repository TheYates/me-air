import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.alterTable('equipment', (table) => {
    table.date('warranty_expiry').nullable();
    table.date('purchase_date').nullable().alter(); // Make sure purchase_date exists and is nullable
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.alterTable('equipment', (table) => {
    table.dropColumn('warranty_expiry');
  });
} 