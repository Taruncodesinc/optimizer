import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISpecialization extends Document {
  name: string;
  description?: string;
  icon?: string;
}

const SpecializationSchema = new Schema<ISpecialization>(
  {
    name: { type: String, required: true, unique: true },
    description: String,
    icon: String,
  },
  { timestamps: true }
);

export const Specialization: Model<ISpecialization> =
  (mongoose.models.Specialization as Model<ISpecialization>) ||
  mongoose.model<ISpecialization>("Specialization", SpecializationSchema);
