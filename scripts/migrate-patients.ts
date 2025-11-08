import mongoose from "mongoose";
import { User, Patient } from "../server/models";

async function migratePatients() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("MONGODB_URI not set");
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");

    // Find all users with role='patient'
    const patientUsers = await User.find({ role: "patient" });
    console.log(`Found ${patientUsers.length} patient users`);

    let created = 0;
    let skipped = 0;

    for (const user of patientUsers) {
      const existing = await Patient.findOne({ userId: user._id });

      if (existing) {
        console.log(`✓ Patient profile already exists for ${user.name}`);
        skipped++;
      } else {
        // Create patient profile with default values
        await Patient.create({
          userId: user._id,
          location: "Not specified",
          medicalHistory: [],
        });
        console.log(`✓ Created patient profile for ${user.name}`);
        created++;
      }
    }

    console.log(`\n✅ Migration complete: ${created} created, ${skipped} skipped`);
    process.exit(0);
  } catch (err) {
    console.error("Migration failed:", err);
    process.exit(1);
  }
}

migratePatients();
