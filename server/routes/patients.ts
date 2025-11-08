import { RequestHandler } from "express";
import { Patient, User } from "../models";
import { dbReady } from "../db/connection";
import { z } from "zod";
import mongoose from "mongoose";

const createPatientSchema = z.object({
  userId: z.string(),
  location: z.string().optional(),
  medicalHistory: z.array(z.string()).optional(),
});

const updatePatientSchema = z.object({
  location: z.string().optional(),
  medicalHistory: z.array(z.string()).optional(),
});

export const createPatient: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });

  const parse = createPatientSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  const { userId, location, medicalHistory } = parse.data;

  const existing = await Patient.findOne({ userId });
  if (existing) return res.status(409).json({ error: "Patient record already exists" });

  const patient = await Patient.create({
    userId: new mongoose.Types.ObjectId(userId),
    location,
    medicalHistory: medicalHistory || [],
  });

  return res.json(patient);
};

export const getByUser: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });
  const userId = req.params.userId;
  const patient = await Patient.findOne({ userId: new mongoose.Types.ObjectId(userId) });
  if (!patient) return res.status(404).json({ error: "Patient not found" });
  return res.json(patient);
};

export const updatePatient: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });

  const parse = updatePatientSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  const patientId = req.params.id;
  const updated = await Patient.findByIdAndUpdate(
    new mongoose.Types.ObjectId(patientId),
    parse.data,
    { new: true }
  );

  if (!updated) return res.status(404).json({ error: "Patient not found" });
  return res.json(updated);
};

export const getPatientWithUser: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });
  
  const userId = req.params.userId;
  const patient = await Patient.findOne({ userId: new mongoose.Types.ObjectId(userId) });
  if (!patient) return res.status(404).json({ error: "Patient not found" });

  const user = await User.findById(userId).select("-passwordHash");
  return res.json({ ...patient.toObject(), user });
};
