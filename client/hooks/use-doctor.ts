import { useEffect, useState } from "react";
import { useAuth } from "./use-auth";

export interface Doctor {
  _id: string;
  userId: string;
  specialization: string;
  clinic: string;
  experienceYears?: number;
  location?: string;
  ratings?: number;
  availability?: {
    dayOfWeek: number;
    start: string;
    end: string;
  }[];
  user?: {
    name: string;
    email: string;
    phone?: string;
  };
}

export interface DoctorAppointment {
  _id: string;
  patientId: string;
  doctorId: string;
  start: string;
  end: string;
  reason?: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  patientName?: string;
}

export function useDoctor(autoCreate = true) {
  const { user } = useAuth();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchDoctor = async () => {
      try {
        const res = await fetch(`/api/doctors/by-user/${user.id}`);
        if (res.ok) {
          const d = await res.json();
          setDoctor(d);
          setError(null);
        } else if (res.status === 404) {
          if (autoCreate) {
            try {
              const userRes = await fetch(`/api/users/${user.id}`);
              const userData = userRes.ok ? await userRes.json() : null;
              const specialization = userData?.profile?.specialization || "General Practice";

              const createRes = await fetch("/api/doctors", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  userId: user.id,
                  specialization,
                  clinic: "Not specified",
                }),
              });
              if (createRes.ok) {
                const d = await createRes.json();
                setDoctor(d);
                setError(null);
              } else {
                setError("Failed to create doctor profile");
              }
            } catch (err) {
              setError("Failed to create doctor profile");
            }
          } else {
            setError("Doctor profile not found. Please contact admin.");
          }
        } else {
          setError("Failed to load doctor data");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [user, autoCreate]);

  useEffect(() => {
    if (!doctor) return;

    const fetchAppointments = async () => {
      try {
        const res = await fetch(`/api/appointments?doctorId=${doctor._id}`);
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
  }, [doctor]);

  const updateDoctor = async (updates: Partial<Doctor>) => {
    if (!doctor) return;
    try {
      const res = await fetch(`/api/doctors/${doctor._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const updated = await res.json();
        setDoctor(updated);
        return updated;
      }
    } catch (err) {
      console.error("Failed to update doctor:", err);
    }
  };

  const updateAvailability = async (availability: Doctor["availability"]) => {
    if (!doctor) return;
    try {
      const res = await fetch(`/api/doctors/${doctor._id}/availability`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ availability }),
      });
      if (res.ok) {
        const updated = await res.json();
        setDoctor(updated);
        return updated;
      }
    } catch (err) {
      console.error("Failed to update availability:", err);
    }
  };

  const refetch = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/doctors/by-user/${user.id}`);
      if (res.ok) {
        const d = await res.json();
        setDoctor(d);
      }
    } catch (err) {
      console.error("Failed to refetch doctor:", err);
    }
  };

  return { doctor, appointments, loading, error, updateDoctor, updateAvailability, refetch };
}
