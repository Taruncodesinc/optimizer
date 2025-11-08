import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/use-auth";
import { useDoctor } from "@/hooks/use-doctor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Users, CheckCircle, AlertCircle, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function DoctorDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { doctor, appointments, loading, error } = useDoctor(true);
  const [filtering, setFiltering] = useState<"all" | "pending" | "confirmed">("all");

  if (!user) {
    navigate("/auth/login");
    return null;
  }

  if (loading) {
    return (
      <AppLayout>
        <section className="container py-12">
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </section>
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout>
        <section className="container py-12">
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <p className="text-red-800">{error}</p>
            </CardContent>
          </Card>
        </section>
      </AppLayout>
    );
  }

  if (!doctor) {
    return (
      <AppLayout>
        <section className="container py-12">
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground mb-4">Doctor profile not found</p>
              <Button onClick={() => navigate("/")}>Go Home</Button>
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

  const todaysAppointments = appointments.filter((a) => {
    const appointmentDate = new Date(a.start).toDateString();
    const today = new Date().toDateString();
    return appointmentDate === today;
  });

  const pendingConfirmations = appointments.filter((a) => a.status === "pending");
  const confirmedAppointments = appointments.filter((a) => a.status === "confirmed");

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

  return (
    <AppLayout>
      <section className="container py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Welcome, Dr. {user.name}!</h1>
            <p className="text-muted-foreground mt-2">Manage your schedule and appointments</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => navigate("/doctor/profile")} variant="outline" size="sm">
              Profile
            </Button>
            <Button variant="outline" size="sm" onClick={logout}>
              Logout
            </Button>
          </div>
        </div>

        {/* Welcome Card */}
        <Card className="mb-8 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle>{doctor.specialization}</CardTitle>
            <CardDescription>{doctor.clinic}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Total Appointments</p>
                  <p className="text-2xl font-bold">{appointments.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Today's Appointments</p>
                  <p className="text-2xl font-bold">{todaysAppointments.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-8 h-8 text-orange-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Pending Confirmations</p>
                  <p className="text-2xl font-bold">{pendingConfirmations.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Confirmed</p>
                  <p className="text-2xl font-bold">{confirmedAppointments.length}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <Button
            onClick={() => navigate("/doctor/availability")}
            size="lg"
            className="flex-1 h-auto py-3"
          >
            <Settings className="w-4 h-4 mr-2" />
            Manage Availability
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate("/doctor/appointments")}
            size="lg"
            className="flex-1 h-auto py-3"
          >
            <Calendar className="w-4 h-4 mr-2" />
            View All Appointments
          </Button>
        </div>

        {/* Today's Appointments */}
        {todaysAppointments.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Today's Appointments</h2>
            <div className="space-y-3">
              {todaysAppointments.map((appointment) => (
                <AppointmentCard key={appointment._id} appointment={appointment} />
              ))}
            </div>
          </div>
        )}

        {/* All Appointments */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">All Appointments</h2>
            <div className="flex gap-2">
              {(["all", "pending", "confirmed"] as const).map((status) => (
                <Button
                  key={status}
                  variant={filtering === status ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFiltering(status)}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          {filteredAppointments.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No appointments found</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredAppointments.map((appointment) => (
                <AppointmentCard key={appointment._id} appointment={appointment} />
              ))}
            </div>
          )}
        </div>
      </section>
    </AppLayout>
  );
}

function AppointmentCard({ appointment }: { appointment: any }) {
  const navigate = useNavigate();
  const startDate = new Date(appointment.start);
  const endDate = new Date(appointment.end);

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

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-semibold text-lg">{appointment.reason || "Consultation"}</h3>
              <Badge className={`${getStatusColor(appointment.status)} border-0`}>
                {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
              </Badge>
            </div>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>
                <Calendar className="w-4 h-4 inline mr-2" />
                {startDate.toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                })}
              </p>
              <p>
                <Clock className="w-4 h-4 inline mr-2" />
                {startDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })} -{" "}
                {endDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {appointment.status === "pending" && (
              <>
                <Button
                  size="sm"
                  onClick={() => navigate(`/doctor/appointment/${appointment._id}`)}
                >
                  Confirm
                </Button>
                <Button variant="outline" size="sm">
                  Decline
                </Button>
              </>
            )}
            {appointment.status === "confirmed" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/doctor/appointment/${appointment._id}`)}
              >
                View Details
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
