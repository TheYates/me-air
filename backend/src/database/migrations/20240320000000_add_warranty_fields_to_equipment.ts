import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  const hasWarrantyExpiry = await knex.schema.hasColumn('equipment', 'warranty_expiry');
  
  if (!hasWarrantyExpiry) {
    await knex.schema.alterTable('equipment', (table) => {
      table.date('warranty_expiry').nullable();
    });
  }

  // Just alter purchase_date to be nullable
  return knex.schema.alterTable('equipment', (table) => {
    table.date('purchase_date').nullable().alter();
  });
}

export async function down(knex: Knex): Promise<void> {
  const hasWarrantyExpiry = await knex.schema.hasColumn('equipment', 'warranty_expiry');
  
  if (hasWarrantyExpiry) {
    return knex.schema.alterTable('equipment', (table) => {
      table.dropColumn('warranty_expiry');
    });
  }
} 