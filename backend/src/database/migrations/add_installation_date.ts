import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.alterTable('equipment', (table) => {
    table.date('date_of_installation').nullable().comment('Date when the equipment was installed');
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.alterTable('equipment', (table) => {
    table.dropColumn('date_of_installation');
  });
} 