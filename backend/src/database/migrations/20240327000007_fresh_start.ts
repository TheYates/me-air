import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // Drop all existing tables
  await knex.raw('SET FOREIGN_KEY_CHECKS = 0');
  await knex.raw('DROP TABLE IF EXISTS knex_migrations');
  await knex.raw('DROP TABLE IF EXISTS knex_migrations_lock');
  await knex.raw('DROP TABLE IF EXISTS equipment');
  await knex.raw('DROP TABLE IF EXISTS departments');
  await knex.raw('SET FOREIGN_KEY_CHECKS = 1');

  // Create knex_migrations table first
  await knex.schema.createTable('knex_migrations', (table) => {
    table.increments('id').primary();
    table.string('name').notNullable();
    table.integer('batch').notNullable();
    table.timestamp('migration_time').notNullable().defaultTo(knex.fn.now());
  });

  // Create knex_migrations_lock table
  await knex.schema.createTable('knex_migrations_lock', (table) => {
    table.integer('index').primary().defaultTo(1);
    table.integer('is_locked').defaultTo(0);
  });

  // Create departments table with description
  await knex.schema.createTable('departments', (table) => {
    table.increments('id').unsigned().primary();
    table.string('name').notNullable();
    table.text('description').nullable();
    table.string('manager').nullable();
    table.string('contact_number').nullable();
    table.string('email').nullable();
    table.json('sub_units');
    table.timestamps(true, true);
  });

  // Create equipment table with all fields including new ones
  return knex.schema.createTable('equipment', (table) => {
    table.increments('id').unsigned().primary();
    table.string('name').notNullable();
    table.string('manufacturer').notNullable();
    table.string('country_of_origin').nullable();
    table.integer('year_of_manufacture').nullable();
    table.string('tag_number').notNullable();
    table.string('owner').nullable();
    table.string('maintained_by').nullable();
    table.text('warranty_info').nullable();
    table.integer('department_id').unsigned().notNullable();
    table.string('sub_unit').nullable();
    table.string('model').nullable();
    table.string('mfg_number').nullable();
    table.string('serial_number').notNullable();
    table.enum('status', ['operational', 'maintenance', 'broken', 'retired']).defaultTo('operational');
    table.enum('purchase_type', ['purchase', 'lease', 'rental']).defaultTo('purchase');
    table.date('purchase_date').nullable();
    table.string('purchase_order_number').nullable();
    table.decimal('purchase_cost', 10, 2).nullable();
    table.string('lease_id').nullable();
    table.string('photo_url').nullable();
    table.boolean('has_service_contract').defaultTo(false);
    table.string('service_organization').nullable();
    table.json('service_types').nullable();
    table.string('contact_info').nullable();
    table.string('employee_number').nullable();
    table.timestamps(true, true);

    // Add foreign key
    table.foreign('department_id').references('departments.id');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('equipment');
  await knex.schema.dropTableIfExists('departments');
  await knex.schema.dropTableIfExists('knex_migrations');
  return knex.schema.dropTableIfExists('knex_migrations_lock');
} 