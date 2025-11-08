import { RequestHandler } from "express";
import { dbReady } from "../db/connection";
import { Appointment, Patient } from "../models";
import { z } from "zod";
import mongoose from "mongoose";

const createSchema = z.object({
  patientId: z.string(),
  doctorId: z.string(),
  start: z.string().datetime(),
  end: z.string().datetime(),
  reason: z.string().optional(),
  urgency: z.number().min(1).max(5).optional(),
});

export const createAppointment: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });

  const parse = createSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  const { patientId, doctorId, start, end, reason, urgency } = parse.data;

  const patient = await Patient.findById(new mongoose.Types.ObjectId(patientId));
  if (!patient) return res.status(404).json({ error: "Patient not found" });

  const created = await Appointment.create({
    patientId: new mongoose.Types.ObjectId(patientId),
    doctorId: new mongoose.Types.ObjectId(doctorId),
    start: new Date(start),
    end: new Date(end),
    reason,
    status: "pending",
    priorityScore: urgency || 3,
  });
  return res.json(created);
};

export const listAppointments: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });

  const { role, status, doctorId, patientId } = req.query as Record<string, string>;
  const q: any = {};

  if (status) q.status = status;
  if (doctorId) q.doctorId = new mongoose.Types.ObjectId(doctorId);
  if (patientId) q.patientId = new mongoose.Types.ObjectId(patientId);

  const items = await Appointment.find(q)
    .populate("patientId", "userId")
    .populate("doctorId", "userId")
    .sort({ start: -1 })
    .limit(100);

  return res.json(items);
};

const updateSchema = z.object({
  status: z.enum(["pending", "confirmed", "cancelled", "completed"]).optional(),
  reason: z.string().optional(),
  urgency: z.number().optional(),
});

export const updateAppointment: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });

  const parse = updateSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  const id = req.params.id;
  const updated = await Appointment.findByIdAndUpdate(
    new mongoose.Types.ObjectId(id),
    parse.data,
    { new: true }
  );

  if (!updated) return res.status(404).json({ error: "Appointment not found" });
  return res.json(updated);
};

export const confirmAppointment: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });

  const id = req.params.id;
  const updated = await Appointment.findByIdAndUpdate(
    new mongoose.Types.ObjectId(id),
    { status: "confirmed" },
    { new: true }
  );

  if (!updated) return res.status(404).json({ error: "Appointment not found" });
  return res.json(updated);
};

export const cancelAppointment: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });

  const id = req.params.id;
  const updated = await Appointment.findByIdAndUpdate(
    new mongoose.Types.ObjectId(id),
    { status: "cancelled" },
    { new: true }
  );

  if (!updated) return res.status(404).json({ error: "Appointment not found" });
  return res.json(updated);
};
