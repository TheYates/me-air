import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // Insert seed data without deleting first
  const existingTypes = await knex("maintenance_types").select("name");
  
  if (existingTypes.length === 0) {
    await knex("maintenance_types").insert([
      { name: "Preventive", color: "bg-blue-500" },
      { name: "Calibration", color: "bg-green-500" },
      { name: "Repair", color: "bg-red-500" },
      { name: "Inspection", color: "bg-yellow-500" },
    ]);
  }
} 