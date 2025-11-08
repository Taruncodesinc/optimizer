import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { usePatient } from "@/hooks/use-patient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Calendar, Clock, AlertCircle, CheckCircle } from "lucide-react";
import { toast } from "sonner";

interface Doctor {
  _id: string;
  specialization: string;
  clinic: string;
  location?: string;
  experienceYears?: number;
  user?: {
    name: string;
  };
}

interface TimeSlot {
  start: Date;
  end: Date;
}

export default function BookAppointment() {
  const { doctorId } = useParams<{ doctorId: string }>();
  const navigate = useNavigate();
  const { patient } = usePatient();

  const [step, setStep] = useState<"select-date" | "select-time" | "confirm">("select-date");
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [reason, setReason] = useState("");
  const [urgency, setUrgency] = useState(3);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchDoctor();
  }, [doctorId]);

  useEffect(() => {
    if (selectedDate) {
      fetchSlots();
    }
  }, [selectedDate]);

  const fetchDoctor = async () => {
    try {
      const res = await fetch(`/api/doctors/${doctorId}`);
      if (res.ok) {
        const data = await res.json();
        setDoctor(data);
      } else {
        toast.error("Doctor not found");
        navigate("/patient/search-doctors");
      }
    } catch (err) {
      toast.error("Failed to load doctor details");
    } finally {
      setLoading(false);
    }
  };

  const fetchSlots = async () => {
    if (!selectedDate || !doctorId) return;

    try {
      setSlotsLoading(true);
      const res = await fetch(`/api/doctors/${doctorId}/schedule?date=${selectedDate}`);
      if (res.ok) {
        const { availability, appointments } = await res.json();

        if (!availability) {
          toast.error("Doctor has no availability on this date");
          setSlots([]);
          return;
        }

        const generatedSlots: TimeSlot[] = [];
        const [startHour, startMin] = availability.start.split(":").map(Number);
        const [endHour, endMin] = availability.end.split(":").map(Number);

        const date = new Date(selectedDate);
        let current = new Date(date);
        current.setHours(startHour, startMin, 0, 0);

        const dayEnd = new Date(date);
        dayEnd.setHours(endHour, endMin, 0, 0);

        while (current < dayEnd) {
          const slotEnd = new Date(current.getTime() + 30 * 60000);

          const isBooked = appointments.some(
            (a: any) =>
              new Date(a.start) <= current && new Date(a.end) > current
          );

          if (!isBooked && slotEnd <= dayEnd) {
            generatedSlots.push({ start: new Date(current), end: slotEnd });
          }

          current.setMinutes(current.getMinutes() + 30);
        }

        setSlots(generatedSlots);
      }
    } catch (err) {
      toast.error("Failed to load available slots");
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleConfirmBooking = async () => {
    if (!patient || !selectedSlot || !doctor) {
      toast.error("Missing required information");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: patient._id,
          doctorId: doctor._id,
          start: selectedSlot.start.toISOString(),
          end: selectedSlot.end.toISOString(),
          reason,
          urgency,
        }),
      });

      if (res.ok) {
        setSuccess(true);
        toast.success("Appointment booked successfully!");
        setTimeout(() => {
          navigate("/patient/dashboard");
        }, 2000);
      } else {
        toast.error("Failed to book appointment");
      }
    } catch (err) {
      toast.error("Error booking appointment");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <section className="container py-12">
          <div className="flex justify-center py-12">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </section>
      </AppLayout>
    );
  }

  if (!doctor) {
    return null;
  }

  return (
    <AppLayout>
      <section className="container py-12 max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Book an Appointment</h1>
          <p className="text-muted-foreground">
            Schedule a consultation with Dr. {doctor.user?.name}
          </p>
        </div>

        {success && (
          <Card className="mb-8 bg-green-50 border-green-200">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
                  <p className="font-semibold text-green-900">Appointment Booked!</p>
                  <p className="text-sm text-green-700">Redirecting to your dashboard...</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Doctor Info Card */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Dr. {doctor.user?.name}</h2>
                <p className="text-primary font-medium">{doctor.specialization}</p>
                <p className="text-sm text-muted-foreground">{doctor.clinic}</p>
              </div>
              <Badge variant="secondary">{doctor.experienceYears || 0} years exp.</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Step 1: Select Date */}
        {step === "select-date" && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Select Date</CardTitle>
              <CardDescription>Choose the date for your appointment</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <label className="text-sm font-medium mb-2 block">Preferred Date</label>
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
              <Button
                onClick={() => setStep("select-time")}
                disabled={!selectedDate}
                className="w-full"
              >
                Next: Select Time
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Select Time */}
        {step === "select-time" && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Select Time</CardTitle>
              <CardDescription>
                Choose from available slots on{" "}
                {new Date(selectedDate).toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {slotsLoading ? (
                <p className="text-muted-foreground">Loading available slots...</p>
              ) : slots.length === 0 ? (
                <div className="py-6 text-center">
                  <AlertCircle className="w-8 h-8 mx-auto text-orange-600 mb-2" />
                  <p className="text-muted-foreground">No available slots for this date</p>
                  <Button
                    variant="outline"
                    onClick={() => setStep("select-date")}
                    className="mt-4"
                  >
                    Choose Different Date
                  </Button>
                </div>
              ) : (
                <div>
                  <div className="grid grid-cols-3 gap-2 mb-6">
                    {slots.map((slot, idx) => (
                      <Button
                        key={idx}
                        variant={selectedSlot === slot ? "default" : "outline"}
                        onClick={() => setSelectedSlot(slot)}
                        className="flex flex-col items-center h-auto py-2"
                      >
                        <Clock className="w-4 h-4 mb-1" />
                        {slot.start.toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </Button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setStep("select-date")}
                      className="flex-1"
                    >
                      Back
                    </Button>
                    <Button
                      onClick={() => setStep("confirm")}
                      disabled={!selectedSlot}
                      className="flex-1"
                    >
                      Next: Confirm
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Step 3: Confirm */}
        {step === "confirm" && selectedSlot && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Confirm Appointment</CardTitle>
              <CardDescription>Review and confirm your appointment details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 mb-6">
                <div>
                  <p className="text-sm text-muted-foreground">Doctor</p>
                  <p className="font-semibold">Dr. {doctor.user?.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Date & Time</p>
                  <p className="font-semibold">
                    {selectedSlot.start.toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}{" "}
                    at{" "}
                    {selectedSlot.start.toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Reason for Visit</label>
                  <Input
                    placeholder="e.g., General checkup, Consultation"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-3 block">
                    Urgency Level: {urgency}
                  </label>
                  <Slider
                    value={[urgency]}
                    onValueChange={(value) => setUrgency(value[0])}
                    min={1}
                    max={5}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-2">
                    <span>Low</span>
                    <span>High</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setStep("select-time")}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  onClick={handleConfirmBooking}
                  disabled={submitting}
                  className="flex-1"
                >
                  {submitting ? "Booking..." : "Confirm Booking"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </section>
    </AppLayout>
  );
}
