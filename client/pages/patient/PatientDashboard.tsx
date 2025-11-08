import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/use-auth";
import { usePatient } from "@/hooks/use-patient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, User, Plus, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function PatientDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { patient, appointments, loading, error } = usePatient();
  const [filtering, setFiltering] = useState<"all" | "pending" | "confirmed" | "completed">("all");

  if (!user) {
    navigate("/auth/login");
    return null;
  }

  const filteredAppointments = appointments.filter((a) => {
    if (filtering === "all") return true;
    return a.status === filtering;
  });

  const upcomingAppointments = filteredAppointments.filter((a) => new Date(a.start) > new Date());
  const pendingConfirmations = appointments.filter((a) => a.status === "pending");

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

  return (
    <AppLayout>
      <section className="container py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Welcome, {user.name}!</h1>
            <p className="text-muted-foreground mt-2">Manage your appointments and health records</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate("/patient/profile")}>
              <User className="w-4 h-4 mr-2" />
              Profile
            </Button>
            <Button variant="outline" size="sm" onClick={logout}>
              Logout
            </Button>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Welcome Card */}
        <Card className="mb-8 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle>Your Health at a Glance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-4">
                <Calendar className="w-8 h-8 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Upcoming Appointments</p>
                  <p className="text-2xl font-bold">{upcomingAppointments.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Clock className="w-8 h-8 text-orange-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Pending Confirmations</p>
                  <p className="text-2xl font-bold">{pendingConfirmations.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <User className="w-8 h-8 text-green-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Location</p>
                  <p className="text-lg font-semibold">{patient?.location || "Not set"}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="flex gap-3 mb-8">
          <Button
            onClick={() => navigate("/patient/search-doctors")}
            className="flex-1"
            size="lg"
          >
            <Search className="w-4 h-4 mr-2" />
            Search & Book Appointment
          </Button>
          <Button variant="outline" size="lg" onClick={() => navigate("/patient/appointments")}>
            <Plus className="w-4 h-4 mr-2" />
            View All Appointments
          </Button>
        </div>

        {/* Appointments Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">Your Appointments</h2>
            <div className="flex gap-2">
              {(["all", "pending", "confirmed", "completed"] as const).map((status) => (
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
                  <p className="text-muted-foreground mb-4">No appointments yet</p>
                  <Button onClick={() => navigate("/patient/search-doctors")}>
                    Book Your First Appointment
                  </Button>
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
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/patient/appointment/${appointment._id}`)}
          >
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
