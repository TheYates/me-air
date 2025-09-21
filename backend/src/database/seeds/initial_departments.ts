import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
    // Delete existing entries
    await knex("departments").del();

    // Insert seed entries
    await knex("departments").insert([
        {
            name: "Radiology",
            sub_units: JSON.stringify([
                "MRI",
                "CT Scan",
                "X-Ray",
                "Ultrasound"
            ])
        },
        {
            name: "Laboratory",
            sub_units: JSON.stringify([
                "Hematology",
                "Biochemistry",
                "Microbiology",
                "Pathology"
            ])
        },
        {
            name: "Surgery",
            sub_units: JSON.stringify([
                "Operating Room",
                "Recovery Room",
                "CSSD",
                "Pre-Op"
            ])
        }
    ]);
} 