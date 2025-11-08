import { Doctor, Appointment, Patient } from "../../models";
import mongoose from "mongoose";

export interface SlotRequest {
  patientId: string;
  preferredDoctorId?: string;
  durationMinutes: number;
  desiredStart?: Date;
  urgency?: number;
}

export interface SuggestedSlot {
  doctorId: string;
  start: Date;
  end: Date;
  priorityScore: number;
}

export async function suggestSlots(request: SlotRequest): Promise<SuggestedSlot[]> {
  const { patientId, preferredDoctorId, durationMinutes = 30, desiredStart, urgency = 3 } = request;

  const searchStart = desiredStart || new Date();
  const slots: SuggestedSlot[] = [];

  let doctors = [];
  if (preferredDoctorId) {
    const doc = await Doctor.findById(new mongoose.Types.ObjectId(preferredDoctorId));
    if (doc) doctors = [doc];
  } else {
    doctors = await Doctor.find().limit(20);
  }

  for (const doctor of doctors) {
    if (!doctor.availability || doctor.availability.length === 0) continue;

    let searchDate = new Date(searchStart);
    for (let day = 0; day < 30; day++) {
      const dayOfWeek = searchDate.getDay();
      const dayAvail = doctor.availability.find((a) => a.dayOfWeek === dayOfWeek);

      if (dayAvail) {
        const [startHour, startMin] = dayAvail.start.split(":").map(Number);
        const [endHour, endMin] = dayAvail.end.split(":").map(Number);

        const slotStart = new Date(searchDate);
        slotStart.setHours(startHour, startMin, 0, 0);

        const slotEnd = new Date(searchDate);
        slotEnd.setHours(endHour, endMin, 0, 0);

        if (slotStart < searchDate) {
          slotStart.setDate(slotStart.getDate() + 1);
          slotEnd.setDate(slotEnd.getDate() + 1);
        }

        const appointments = await Appointment.find({
          doctorId: doctor._id,
          start: { $gte: searchDate },
          end: { $lte: slotEnd },
        });

        const bookedTimes = appointments.map((a) => ({ start: a.start, end: a.end }));
        const availableSlots = findAvailableSlots(slotStart, slotEnd, durationMinutes, bookedTimes);

        for (const slot of availableSlots) {
          slots.push({
            doctorId: String(doctor._id),
            start: slot.start,
            end: slot.end,
            priorityScore: urgency,
          });
        }
      }

      searchDate.setDate(searchDate.getDate() + 1);
    }
  }

  return slots.sort((a, b) => (a.priorityScore > b.priorityScore ? -1 : 1)).slice(0, 10);
}

function findAvailableSlots(
  start: Date,
  end: Date,
  durationMinutes: number,
  booked: { start: Date; end: Date }[]
): { start: Date; end: Date }[] {
  const slots: { start: Date; end: Date }[] = [];
  let current = new Date(start);

  while (current.getTime() + durationMinutes * 60000 <= end.getTime()) {
    const slotEnd = new Date(current.getTime() + durationMinutes * 60000);

    const isBooked = booked.some((b) => !(slotEnd <= b.start || current >= b.end));

    if (!isBooked) {
      slots.push({ start: new Date(current), end: slotEnd });
    }

    current.setMinutes(current.getMinutes() + 30);
  }

  return slots;
}

export async function mlSuggestSlots(request: SlotRequest): Promise<SuggestedSlot[]> {
  return suggestSlots(request);
}
