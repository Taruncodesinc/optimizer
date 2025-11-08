import mongoose from "mongoose";
import { Specialization } from "../server/models";

const specializations = [
  { name: "Cardiology", description: "Heart and cardiovascular system disorders" },
  { name: "Dermatology", description: "Skin, hair, and nail disorders" },
  { name: "Gastroenterology", description: "Digestive system disorders" },
  { name: "Neurology", description: "Brain and nervous system disorders" },
  { name: "Orthopedics", description: "Bone, joint, and musculoskeletal disorders" },
  { name: "Pediatrics", description: "Medical care for infants, children, and adolescents" },
  { name: "Psychiatry", description: "Mental health and behavioral disorders" },
  { name: "Radiology", description: "Medical imaging and diagnostic imaging" },
  { name: "Surgery", description: "Surgical procedures and operations" },
  { name: "Oncology", description: "Cancer diagnosis and treatment" },
  { name: "ENT", description: "Ear, nose, and throat disorders" },
  { name: "Ophthalmology", description: "Eye and vision disorders" },
  { name: "Gynecology", description: "Women's reproductive health" },
  { name: "Urology", description: "Urinary system and male reproductive health" },
  { name: "Pulmonology", description: "Lung and respiratory disorders" },
  { name: "Rheumatology", description: "Joint and autoimmune diseases" },
  { name: "Nephrology", description: "Kidney and renal system disorders" },
  { name: "Endocrinology", description: "Hormone and metabolic disorders" },
  { name: "Dentistry", description: "Oral health and dental care" },
  { name: "General Practice", description: "Primary healthcare and general medicine" },
];

async function seedSpecializations() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("MONGODB_URI not set");
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");

    // Clear existing specializations
    await Specialization.deleteMany({});
    console.log("Cleared existing specializations");

    // Insert new specializations
    const created = await Specialization.insertMany(specializations);
    console.log(`✅ Created ${created.length} specializations:`);
    created.forEach((spec) => {
      console.log(`  • ${spec.name}`);
    });

    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}

seedSpecializations();
