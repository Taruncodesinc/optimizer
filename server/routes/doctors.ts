import { RequestHandler } from "express";
import { Doctor, Appointment, User } from "../models";
import { dbReady } from "../db/connection";
import { z } from "zod";
import mongoose from "mongoose";

const createDoctorSchema = z.object({
  userId: z.string(),
  specialization: z.string(),
  clinic: z.string(),
  experienceYears: z.number().optional(),
  location: z.string().optional(),
});

const updateDoctorSchema = z.object({
  specialization: z.string().optional(),
  clinic: z.string().optional(),
  experienceYears: z.number().optional(),
  location: z.string().optional(),
  ratings: z.number().optional(),
});

const availabilitySchema = z.object({
  availability: z.array(
    z.object({
      dayOfWeek: z.number().min(0).max(6),
      start: z.string(),
      end: z.string(),
    }),
  ),
});

export const createDoctor: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });

  const parse = createDoctorSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  const { userId, specialization, clinic, experienceYears, location } = parse.data;

  const existing = await Doctor.findOne({ userId: new mongoose.Types.ObjectId(userId) });
  if (existing) return res.status(409).json({ error: "Doctor record already exists" });

  const doctor = await Doctor.create({
    userId: new mongoose.Types.ObjectId(userId),
    specialization: specialization || "General Practice",
    clinic: clinic || "Not specified",
    experienceYears: experienceYears || 0,
    location: location || "Not specified",
    availability: [],
  });

  return res.json(doctor);
};

export const getDoctors: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });

  const { specialization, location, search } = req.query as Record<string, string>;
  const q: Record<string, any> = {};
  
  if (specialization) q.specialization = new RegExp(specialization, "i");
  if (location) q.location = new RegExp(location, "i");
  if (search) {
    q.$or = [
      { specialization: new RegExp(search, "i") },
      { location: new RegExp(search, "i") },
    ];
  }

  const doctors = await Doctor.find(q).limit(50);
  const docsWithUsers = await Promise.all(
    doctors.map(async (doc) => {
      const user = await User.findById(doc.userId).select("-passwordHash");
      return { ...doc.toObject(), user };
    })
  );

  return res.json(docsWithUsers);
};

export const getByUser: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });

  const userId = req.params.userId;
  const doctor = await Doctor.findOne({ userId: new mongoose.Types.ObjectId(userId) });

  if (!doctor) return res.status(404).json({ error: "Doctor not found" });
  
  const user = await User.findById(userId).select("-passwordHash");
  return res.json({ ...doctor.toObject(), user });
};

export const updateDoctor: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });

  const parse = updateDoctorSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  const doctorId = req.params.id;
  const updated = await Doctor.findByIdAndUpdate(
    new mongoose.Types.ObjectId(doctorId),
    parse.data,
    { new: true }
  );

  if (!updated) return res.status(404).json({ error: "Doctor not found" });
  return res.json(updated);
};

export const setAvailability: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });

  const parse = availabilitySchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  const doctorId = req.params.id;
  const updated = await Doctor.findByIdAndUpdate(
    new mongoose.Types.ObjectId(doctorId),
    { availability: parse.data.availability },
    { new: true }
  );

  if (!updated) return res.status(404).json({ error: "Doctor not found" });
  return res.json(updated);
};

export const getSchedule: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });

  const doctorId = req.params.id;
  const date = new Date(String(req.query.date));
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);

  const appointments = await Appointment.find({
    doctorId: new mongoose.Types.ObjectId(doctorId),
    start: { $gte: start, $lte: end },
  });

  const doctor = await Doctor.findById(doctorId);
  const dayOfWeek = date.getDay();
  const dayAvailability = doctor?.availability?.find((a) => a.dayOfWeek === dayOfWeek);

  return res.json({ appointments, availability: dayAvailability });
};

export const getNextAvailableSlot: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });

  const doctorId = req.params.id;
  const doctor = await Doctor.findById(doctorId);

  if (!doctor || !doctor.availability || doctor.availability.length === 0) {
    return res.status(404).json({ error: "No availability set" });
  }

  const now = new Date();
  let searchDate = new Date(now);

  for (let i = 0; i < 30; i++) {
    const dayOfWeek = searchDate.getDay();
    const dayAvailability = doctor.availability.find((a) => a.dayOfWeek === dayOfWeek);

    if (dayAvailability) {
      const [startHour, startMin] = dayAvailability.start.split(":").map(Number);
      const slotStart = new Date(searchDate);
      slotStart.setHours(startHour, startMin, 0, 0);

      if (slotStart > now) {
        const appointments = await Appointment.find({
          doctorId,
          start: { $lte: slotStart },
          end: { $gt: slotStart },
        });

        if (appointments.length === 0) {
          return res.json({
            doctorId,
            start: slotStart,
            end: new Date(slotStart.getTime() + 30 * 60000),
          });
        }
      }
    }

    searchDate.setDate(searchDate.getDate() + 1);
  }

  return res.status(404).json({ error: "No available slots in next 30 days" });
};
