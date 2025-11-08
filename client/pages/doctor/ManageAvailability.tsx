import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/use-auth";
import { useDoctor } from "@/hooks/use-doctor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, Save, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const DAYS = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
];

interface AvailabilitySlot {
  dayOfWeek: number;
  start: string;
  end: string;
}

export default function ManageAvailability() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { doctor, updateAvailability, loading } = useDoctor(true);

  const [slots, setSlots] = useState<AvailabilitySlot[]>(doctor?.availability || []);
  const [newSlot, setNewSlot] = useState<AvailabilitySlot>({
    dayOfWeek: 1,
    start: "09:00",
    end: "17:00",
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
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </section>
      </AppLayout>
    );
  }

  const handleAddSlot = () => {
    if (!newSlot.start || !newSlot.end) {
      toast.error("Please enter both start and end times");
      return;
    }

    if (newSlot.start >= newSlot.end) {
      toast.error("End time must be after start time");
      return;
    }

    const daySlots = slots.filter((s) => s.dayOfWeek === newSlot.dayOfWeek);
    const hasConflict = daySlots.some(
      (s) => !(newSlot.end <= s.start || newSlot.start >= s.end)
    );

    if (hasConflict) {
      toast.error("This time slot conflicts with existing availability");
      return;
    }

    setSlots([...slots, { ...newSlot }]);
    setNewSlot({
      dayOfWeek: newSlot.dayOfWeek,
      start: "09:00",
      end: "17:00",
    });
    toast.success("Time slot added");
  };

  const handleRemoveSlot = (index: number) => {
    setSlots(slots.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (slots.length === 0) {
      toast.error("Please add at least one availability slot");
      return;
    }

    try {
      setSaving(true);
      await updateAvailability(slots);
      toast.success("Availability updated successfully!");
    } catch (err) {
      toast.error("Failed to update availability");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setSlots(doctor?.availability || []);
    navigate("/doctor/dashboard");
  };

  const slotsByDay = DAYS.map((day) => ({
    ...day,
    slots: slots.filter((s) => s.dayOfWeek === day.value),
  }));

  return (
    <AppLayout>
      <section className="container py-12 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Manage Your Availability</h1>
          <p className="text-muted-foreground mt-2">
            Set your working hours and availability for each day of the week
          </p>
        </div>

        {/* Add New Slot Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg">Add Time Slot</CardTitle>
            <CardDescription>Add a new availability window</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Day</label>
                <select
                  value={newSlot.dayOfWeek}
                  onChange={(e) =>
                    setNewSlot({ ...newSlot, dayOfWeek: parseInt(e.target.value) })
                  }
                  className="w-full px-3 py-2 border rounded-md bg-background"
                >
                  {DAYS.map((day) => (
                    <option key={day.value} value={day.value}>
                      {day.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Start Time</label>
                <Input
                  type="time"
                  value={newSlot.start}
                  onChange={(e) => setNewSlot({ ...newSlot, start: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">End Time</label>
                <Input
                  type="time"
                  value={newSlot.end}
                  onChange={(e) => setNewSlot({ ...newSlot, end: e.target.value })}
                />
              </div>
              <div className="flex items-end">
                <Button
                  onClick={handleAddSlot}
                  className="w-full"
                  disabled={saving}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Slot
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Weekly Schedule */}
        <div className="grid gap-4 mb-8">
          {slotsByDay.map((day) => (
            <Card key={day.value}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{day.label}</CardTitle>
                  {day.slots.length > 0 && (
                    <Badge variant="secondary">{day.slots.length} slot(s)</Badge>
                  )}
                </div>
              </CardHeader>
              {day.slots.length > 0 && (
                <CardContent>
                  <div className="space-y-2">
                    {day.slots.map((slot, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 bg-muted rounded-lg"
                      >
                        <div>
                          <p className="font-medium">
                            {slot.start} - {slot.end}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const slotIndex = slots.indexOf(slot);
                            if (slotIndex !== -1) {
                              handleRemoveSlot(slotIndex);
                            }
                          }}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>

        {slots.length === 0 && (
          <Card className="mb-8 bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <p className="text-blue-900">
                You haven't set any availability yet. Add time slots to start accepting appointments.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={handleSave}
            disabled={saving || slots.length === 0}
            size="lg"
            className="flex-1"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? "Saving..." : "Save Availability"}
          </Button>
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={saving}
            size="lg"
            className="flex-1"
          >
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
        </div>
      </section>
    </AppLayout>
  );
}
