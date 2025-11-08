import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/use-auth";
import { useDoctor } from "@/hooks/use-doctor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, CheckCircle, X, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function AppointmentManagement() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { doctor, appointments, loading } = useDoctor(true);
  const [filtering, setFiltering] = useState<"all" | "pending" | "confirmed" | "completed">(
    "all"
  );
  const [actingOn, setActingOn] = useState<string | null>(null);

  if (!user) {
    navigate("/auth/login");
    return null;
  }

  if (loading) {
    return (
      <AppLayout>
        <section className="container py-12">
          <div className="flex justify-center py-12">
            <p className="text-muted-foreground">Loading appointments...</p>
          </div>
        </section>
      </AppLayout>
    );
  }

  if (!doctor) {
    return (
      <AppLayout>
        <section className="container py-12">
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <p className="text-red-800">Doctor profile not found</p>
            </CardContent>
          </Card>
        </section>
      </AppLayout>
    );
  }

  const filteredAppointments = appointments.filter((a) => {
    if (filtering === "all") return true;
    return a.status === filtering;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleConfirm = async (appointmentId: string) => {
    try {
      setActingOn(appointmentId);
      const res = await fetch(`/api/appointments/${appointmentId}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (res.ok) {
        toast.success("Appointment confirmed!");
      } else {
        toast.error("Failed to confirm appointment");
      }
    } catch (err) {
      toast.error("Error confirming appointment");
    } finally {
      setActingOn(null);
    }
  };

  const handleCancel = async (appointmentId: string) => {
    try {
      setActingOn(appointmentId);
      const res = await fetch(`/api/appointments/${appointmentId}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (res.ok) {
        toast.success("Appointment cancelled");
      } else {
        toast.error("Failed to cancel appointment");
      }
    } catch (err) {
      toast.error("Error cancelling appointment");
    } finally {
      setActingOn(null);
    }
  };

  return (
    <AppLayout>
      <section className="container py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Appointment Management</h1>
          <p className="text-muted-foreground mt-2">
            Review, confirm, and manage your appointments
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-8">
          {(["all", "pending", "confirmed", "completed"] as const).map((status) => (
            <Button
              key={status}
              variant={filtering === status ? "default" : "outline"}
              onClick={() => setFiltering(status)}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Button>
          ))}
        </div>

        {/* Appointments List */}
        {filteredAppointments.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  No {filtering !== "all" ? filtering + " " : ""}
                  appointments found
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map((appointment) => (
              <AppointmentCard
                key={appointment._id}
                appointment={appointment}
                onConfirm={() => handleConfirm(appointment._id)}
                onCancel={() => handleCancel(appointment._id)}
                isLoading={actingOn === appointment._id}
                getStatusColor={getStatusColor}
              />
            ))}
          </div>
        )}
      </section>
    </AppLayout>
  );
}

function AppointmentCard({
  appointment,
  onConfirm,
  onCancel,
  isLoading,
  getStatusColor,
}: {
  appointment: any;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading: boolean;
  getStatusColor: (status: string) => string;
}) {
  const startDate = new Date(appointment.start);
  const endDate = new Date(appointment.end);
  const now = new Date();
  const isUpcoming = startDate > now;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Appointment Details */}
          <div className="md:col-span-2">
            <div className="mb-3">
              <h3 className="font-semibold text-lg">{appointment.reason || "Consultation"}</h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={`${getStatusColor(appointment.status)} border-0`}>
                  {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                </Badge>
                {!isUpcoming && (
                  <Badge variant="outline" className="text-xs">
                    Past
                  </Badge>
                )}
              </div>
            </div>

            <div className="space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {startDate.toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {startDate.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                -{" "}
                {endDate.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>

          {/* Urgency & Notes */}
          <div>
            {appointment.priorityScore && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">Urgency Level</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <div
                      key={level}
                      className={`w-2 h-6 rounded-sm ${
                        level <= appointment.priorityScore
                          ? "bg-red-500"
                          : "bg-gray-200"
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2">
            {appointment.status === "pending" && (
              <>
                <Button
                  onClick={onConfirm}
                  disabled={isLoading}
                  size="sm"
                  className="w-full"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Confirm
                </Button>
                <Button
                  onClick={onCancel}
                  disabled={isLoading}
                  variant="outline"
                  size="sm"
                  className="w-full text-red-600 hover:text-red-600"
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
              </>
            )}
            {appointment.status === "confirmed" && isUpcoming && (
              <Button
                onClick={onCancel}
                disabled={isLoading}
                variant="outline"
                size="sm"
                className="w-full text-red-600 hover:text-red-600"
              >
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            )}
            {!isUpcoming && (
              <div className="text-xs text-muted-foreground text-center py-2">
                This appointment is in the past
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
