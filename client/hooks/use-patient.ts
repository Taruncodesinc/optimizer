import { useEffect, useState } from "react";
import { useAuth } from "./use-auth";

export interface Appointment {
  _id: string;
  patientId: string;
  doctorId: string;
  start: string;
  end: string;
  reason?: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  priorityScore?: number;
}

export interface Patient {
  _id: string;
  userId: string;
  location?: string;
  medicalHistory?: string[];
  user?: {
    name: string;
    email: string;
    phone?: string;
  };
}

export function usePatient(autoCreate = true) {
  const { user } = useAuth();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchPatient = async () => {
      try {
        const res = await fetch(`/api/patients/by-user/${user.id}`);
        if (res.ok) {
          const p = await res.json();
          setPatient(p);
        } else if (res.status === 404 && autoCreate) {
          const createRes = await fetch("/api/patients", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: user.id }),
          });
          if (createRes.ok) {
            const p = await createRes.json();
            setPatient(p);
          }
        } else {
          setError("Failed to load patient data");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
  }, [user, autoCreate]);

  useEffect(() => {
    if (!patient) return;

    const fetchAppointments = async () => {
      try {
        const res = await fetch(`/api/appointments?patientId=${patient._id}`);
        if (res.ok) {
          const data = await res.json();
          setAppointments(data);
        }
      } catch (err) {
        console.error("Failed to fetch appointments:", err);
      }
    };

    fetchAppointments();

    const interval = setInterval(fetchAppointments, 5000);
    return () => clearInterval(interval);
  }, [patient]);

  const updatePatient = async (updates: Partial<Patient>) => {
    if (!patient) return;
    try {
      const res = await fetch(`/api/patients/${patient._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const updated = await res.json();
        setPatient(updated);
        return updated;
      }
    } catch (err) {
      console.error("Failed to update patient:", err);
    }
  };

  const refetch = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/patients/by-user/${user.id}`);
      if (res.ok) {
        const p = await res.json();
        setPatient(p);
      }
    } catch (err) {
      console.error("Failed to refetch patient:", err);
    }
  };

  return { patient, appointments, loading, error, updatePatient, refetch };
}
