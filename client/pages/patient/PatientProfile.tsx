import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/use-auth";
import { usePatient } from "@/hooks/use-patient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { User, Mail, Phone, MapPin, Save, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function PatientProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { patient, updatePatient, loading } = usePatient();

  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    location: patient?.location || "",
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

  const handleSave = async () => {
    if (!patient) return;

    try {
      setSaving(true);

      await updatePatient({
        location: formData.location,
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
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      location: patient?.location || "",
    });
    setEditing(false);
  };

  return (
    <AppLayout>
      <section className="container py-12 max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Your Profile</h1>
          <p className="text-muted-foreground">Manage your personal information</p>
        </div>

        {/* Profile Header Card */}
        <Card className="mb-8 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{user.name}</h2>
                <p className="text-muted-foreground">Patient</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Edit Form */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your profile details</CardDescription>
            </div>
            {!editing && (
              <Button onClick={() => setEditing(true)} variant="outline">
                Edit Profile
              </Button>
            )}
          </CardHeader>

          <CardContent>
            <div className="space-y-6">
              {/* Name */}
              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Full Name
                </label>
                <Input
                  value={formData.name}
                  disabled={true}
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Contact support to change your name
                </p>
              </div>

              {/* Email */}
              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email
                </label>
                <Input
                  value={formData.email}
                  disabled={true}
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Contact support to change your email
                </p>
              </div>

              {/* Phone */}
              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Phone
                </label>
                <Input
                  value={formData.phone}
                  disabled={true}
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Contact support to change your phone
                </p>
              </div>

              {/* Location (Editable) */}
              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Location
                </label>
                {editing ? (
                  <Input
                    placeholder="Enter your city or location"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, location: e.target.value }))
                    }
                  />
                ) : (
                  <div className="px-3 py-2 bg-muted rounded-md">
                    <p className="text-sm">{formData.location || "Not specified"}</p>
                  </div>
                )}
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

        {/* Medical History Section */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Medical History</CardTitle>
            <CardDescription>Your medical background and history</CardDescription>
          </CardHeader>
          <CardContent>
            {patient?.medicalHistory && patient.medicalHistory.length > 0 ? (
              <ul className="space-y-2">
                {patient.medicalHistory.map((item, idx) => (
                  <li key={idx} className="text-sm text-muted-foreground">
                    • {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No medical history recorded</p>
            )}
          </CardContent>
        </Card>

        {/* Account Settings */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Account Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button variant="outline" className="w-full justify-start">
                Change Password
              </Button>
              <Button variant="outline" className="w-full justify-start text-red-600 hover:text-red-600">
                Delete Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </AppLayout>
  );
}
