import React, { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Calendar, MapPin, Star, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface Doctor {
  _id: string;
  specialization: string;
  clinic: string;
  location?: string;
  experienceYears?: number;
  ratings?: number;
  user?: {
    name: string;
    email: string;
    phone?: string;
  };
}

export default function SearchDoctors() {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [location, setLocation] = useState("");
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/doctors");
      if (res.ok) {
        const data = await res.json();
        setDoctors(data);
        setFilteredDoctors(data);
      }
    } catch (err) {
      toast.error("Failed to load doctors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let results = doctors;

    if (searchTerm) {
      results = results.filter(
        (doc) =>
          doc.user?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          doc.specialization.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (specialization) {
      results = results.filter((doc) =>
        doc.specialization.toLowerCase().includes(specialization.toLowerCase())
      );
    }

    if (location) {
      results = results.filter((doc) =>
        doc.location?.toLowerCase().includes(location.toLowerCase())
      );
    }

    setFilteredDoctors(results);
  }, [searchTerm, specialization, location, doctors]);

  return (
    <AppLayout>
      <section className="container py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Find Your Doctor</h1>
          <p className="text-muted-foreground">
            Search and book appointments with qualified healthcare professionals
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg">Search & Filter</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Doctor Name or Specialty</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Specialization</label>
                <Input
                  placeholder="e.g., Cardiology"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Location</label>
                <Input
                  placeholder="e.g., New York"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>
            {(searchTerm || specialization || location) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  setSpecialization("");
                  setLocation("");
                }}
              >
                Clear Filters
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        {loading ? (
          <div className="flex justify-center py-12">
            <p className="text-muted-foreground">Loading doctors...</p>
          </div>
        ) : filteredDoctors.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <Search className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No doctors found matching your criteria</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            <p className="text-sm text-muted-foreground">
              Found {filteredDoctors.length} doctor{filteredDoctors.length !== 1 ? "s" : ""}
            </p>
            <div className="space-y-4">
              {filteredDoctors.map((doctor) => (
                <DoctorCard key={doctor._id} doctor={doctor} />
              ))}
            </div>
          </div>
        )}
      </section>
    </AppLayout>
  );
}

function DoctorCard({ doctor }: { doctor: Doctor }) {
  const navigate = useNavigate();

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer overflow-hidden">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-xl font-semibold">Dr. {doctor.user?.name}</h3>
              {doctor.ratings && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Star className="w-3 h-3 fill-yellow-400" />
                  {doctor.ratings.toFixed(1)}
                </Badge>
              )}
            </div>

            <div className="space-y-2 mb-4">
              <p className="text-primary font-medium">{doctor.specialization}</p>
              <p className="text-sm text-muted-foreground">{doctor.clinic}</p>
              {doctor.location && (
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {doctor.location}
                </p>
              )}
              {doctor.experienceYears && (
                <p className="text-sm text-muted-foreground">
                  {doctor.experienceYears} years of experience
                </p>
              )}
            </div>

            <Badge variant="secondary" className="flex w-fit items-center gap-1">
              <Calendar className="w-3 h-3" />
              Available
            </Badge>
          </div>

          <div className="flex flex-col gap-2">
            <Button onClick={() => navigate(`/patient/book-appointment/${doctor._id}`)} size="lg">
              <ChevronRight className="w-4 h-4 mr-2" />
              Book Appointment
            </Button>
            <Button variant="outline" onClick={() => navigate(`/patient/doctor/${doctor._id}`)}>
              View Profile
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
