import mongoose from "mongoose";
import { User, Doctor } from "../server/models";

async function migrateDoctors() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("MONGODB_URI not set");
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");

    // Find all users with role='doctor'
    const doctorUsers = await User.find({ role: "doctor" });
    console.log(`Found ${doctorUsers.length} doctor users`);

    let created = 0;
    let skipped = 0;

    for (const user of doctorUsers) {
      const existing = await Doctor.findOne({ userId: user._id });

      if (existing) {
        console.log(`✓ Doctor profile already exists for ${user.name}`);
        skipped++;
      } else {
        // Create doctor profile with default values
        await Doctor.create({
          userId: user._id,
          specialization: "General Practice",
          clinic: "Not specified",
          experienceYears: 0,
          location: "Not specified",
          availability: [
            { dayOfWeek: 1, start: "09:00", end: "17:00" },
            { dayOfWeek: 2, start: "09:00", end: "17:00" },
            { dayOfWeek: 3, start: "09:00", end: "17:00" },
            { dayOfWeek: 4, start: "09:00", end: "17:00" },
            { dayOfWeek: 5, start: "09:00", end: "17:00" },
          ],
        });
        console.log(`✓ Created doctor profile for ${user.name}`);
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

migrateDoctors();
