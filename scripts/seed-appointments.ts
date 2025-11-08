import mongoose from "mongoose";
import { Appointment, Patient, Doctor } from "../server/models";

async function seedAppointments() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("MONGODB_URI not set");
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");

    // Get some patients and doctors
    const patients = await Patient.find().limit(10);
    const doctors = await Doctor.find().limit(10);

    if (patients.length === 0 || doctors.length === 0) {
      console.log("Not enough patients or doctors to create appointments");
      process.exit(0);
    }

    const reasons = [
      "General Checkup",
      "Follow-up Consultation",
      "Diagnosis",
      "Treatment Review",
      "Health Screening",
      "Vaccination",
    ];

    const statuses = ["pending", "confirmed", "completed"];
    const appointments = [];

    // Create 30 sample appointments
    for (let i = 0; i < 30; i++) {
      const patient = patients[i % patients.length];
      const doctor = doctors[i % doctors.length];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const reason = reasons[Math.floor(Math.random() * reasons.length)];

      // Generate random future/past date
      const daysOffset = Math.floor(Math.random() * 60) - 30;
      const start = new Date();
      start.setDate(start.getDate() + daysOffset);
      start.setHours(Math.floor(Math.random() * 8) + 9, 0, 0, 0); // 9 AM to 5 PM

      const end = new Date(start.getTime() + 30 * 60000); // 30 minutes

      appointments.push({
        patientId: patient._id,
        doctorId: doctor._id,
        start,
        end,
        reason,
        status,
        priorityScore: Math.floor(Math.random() * 5) + 1,
      });
    }

    // Clear existing appointments (optional - comment out to keep existing)
    // await Appointment.deleteMany({});
    // console.log("Cleared existing appointments");

    // Insert appointments
    const created = await Appointment.insertMany(appointments, { ordered: false }).catch(
      (err) => {
        // Some inserts may fail due to duplicates - that's ok
        console.log("Some appointments had conflicts (that's ok)");
        return err.result.insertedDocs || [];
      }
    );

    console.log(`✅ Created ${created.length} sample appointments`);
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}

seedAppointments();
