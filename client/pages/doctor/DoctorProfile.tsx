import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/use-auth";
import { useDoctor } from "@/hooks/use-doctor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Users, Mail, Phone, Briefcase, MapPin, Star, Save, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function DoctorProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { doctor, updateDoctor, loading } = useDoctor(true);

  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    specialization: doctor?.specialization || "",
    clinic: doctor?.clinic || "",
    location: doctor?.location || "",
    experienceYears: doctor?.experienceYears || 0,
  });
  const [saving, setSaving] = useState(false);

  if (!user) {
    navigate("/auth/login");
    return null;
  }

  if (loading) {
    return (
      <AppLayout>
        <section className="container py-12">
          <div className="flex justify-center py-12">
            <p className="text-muted-foreground">Loading profile...</p>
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

  const handleSave = async () => {
    try {
      setSaving(true);

      await updateDoctor({
        specialization: formData.specialization,
        clinic: formData.clinic,
        location: formData.location,
        experienceYears: formData.experienceYears,
      });

      toast.success("Profile updated successfully");
      setEditing(false);
    } catch (err) {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      specialization: doctor?.specialization || "",
      clinic: doctor?.clinic || "",
      location: doctor?.location || "",
      experienceYears: doctor?.experienceYears || 0,
    });
    setEditing(false);
  };

  return (
    <AppLayout>
      <section className="container py-12 max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Your Profile</h1>
          <p className="text-muted-foreground">Manage your professional information</p>
        </div>

        {/* Profile Header Card */}
        <Card className="mb-8 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Dr. {user.name}</h2>
                <p className="text-muted-foreground">{doctor.specialization}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Professional Details */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Professional Information</CardTitle>
              <CardDescription>Update your professional details</CardDescription>
            </div>
            {!editing && (
              <Button onClick={() => setEditing(true)} variant="outline">
                Edit Profile
              </Button>
            )}
          </CardHeader>

          <CardContent>
            <div className="space-y-6">
              {/* Specialization */}
              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  Specialization
                </label>
                {editing ? (
                  <Input
                    value={formData.specialization}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        specialization: e.target.value,
                      }))
                    }
                    placeholder="e.g., Cardiology"
                  />
                ) : (
                  <div className="px-3 py-2 bg-muted rounded-md">
                    <p className="text-sm font-medium">{doctor.specialization}</p>
                  </div>
                )}
              </div>

              {/* Clinic/Hospital */}
              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  Clinic/Hospital
                </label>
                {editing ? (
                  <Input
                    value={formData.clinic}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        clinic: e.target.value,
                      }))
                    }
                    placeholder="e.g., City Medical Center"
                  />
                ) : (
                  <div className="px-3 py-2 bg-muted rounded-md">
                    <p className="text-sm font-medium">{doctor.clinic}</p>
                  </div>
                )}
              </div>

              {/* Location */}
              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Location
                </label>
                {editing ? (
                  <Input
                    value={formData.location}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        location: e.target.value,
                      }))
                    }
                    placeholder="e.g., New York"
                  />
                ) : (
                  <div className="px-3 py-2 bg-muted rounded-md">
                    <p className="text-sm font-medium">{doctor.location || "Not specified"}</p>
                  </div>
                )}
              </div>

              {/* Experience */}
              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                  <Star className="w-4 h-4" />
                  Years of Experience
                </label>
                {editing ? (
                  <Input
                    type="number"
                    value={formData.experienceYears}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        experienceYears: parseInt(e.target.value) || 0,
                      }))
                    }
                    placeholder="0"
                    min="0"
                  />
                ) : (
                  <div className="px-3 py-2 bg-muted rounded-md">
                    <p className="text-sm font-medium">
                      {doctor.experienceYears || 0} years
                    </p>
                  </div>
                )}
              </div>

              {/* Contact Information (Read-only) */}
              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email
                </label>
                <div className="px-3 py-2 bg-muted rounded-md">
                  <p className="text-sm">{doctor.user?.email}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Phone
                </label>
                <div className="px-3 py-2 bg-muted rounded-md">
                  <p className="text-sm">{doctor.user?.phone || "Not provided"}</p>
                </div>
              </div>

              {/* Save/Cancel Buttons */}
              {editing && (
                <div className="flex gap-2 pt-4">
                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleCancel}
                    disabled={saving}
                    className="flex-1"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Qualifications Card */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Qualifications</CardTitle>
            <CardDescription>Your professional credentials and licenses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Badge variant="outline">Medical License</Badge>
              <Badge variant="outline">Board Certified</Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Contact support to update qualifications
            </p>
          </CardContent>
        </Card>
      </section>
    </AppLayout>
  );
}
