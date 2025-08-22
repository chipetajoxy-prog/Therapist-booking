import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Therapist, Patient, InsertAppointment } from "@shared/schema";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface BookingForm {
  existingPatientId: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  therapistId: string;
  date: string;
  startTime: string;
  notes: string;
}

const timeSlots = [
  { value: "09:00", label: "9:00 AM" },
  { value: "10:00", label: "10:00 AM" },
  { value: "11:00", label: "11:00 AM" },
  { value: "13:00", label: "1:00 PM" },
  { value: "14:00", label: "2:00 PM" },
  { value: "15:00", label: "3:00 PM" },
  { value: "16:00", label: "4:00 PM" },
  { value: "17:00", label: "5:00 PM" },
];

export default function BookingModal({ isOpen, onClose }: BookingModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [form, setForm] = useState<BookingForm>({
    existingPatientId: "",
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    therapistId: "",
    date: new Date().toISOString().split('T')[0],
    startTime: "",
    notes: "",
  });

  const { data: therapists } = useQuery<Therapist[]>({
    queryKey: ["/api/therapists"],
    enabled: isOpen,
  });

  const { data: patients } = useQuery<Patient[]>({
    queryKey: ["/api/patients"],
    enabled: isOpen,
  });

  const createAppointmentMutation = useMutation({
    mutationFn: async (appointment: InsertAppointment) => {
      const response = await apiRequest("POST", "/api/appointments", appointment);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Appointment booked successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      handleClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to book appointment",
        variant: "destructive",
      });
    },
  });

  const createPatientMutation = useMutation({
    mutationFn: async (patient: { firstName: string; lastName: string; phone: string; email?: string }) => {
      const response = await apiRequest("POST", "/api/patients", patient);
      return response.json();
    },
  });

  const handleClose = () => {
    setForm({
      existingPatientId: "",
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
      therapistId: "",
      date: new Date().toISOString().split('T')[0],
      startTime: "",
      notes: "",
    });
    onClose();
  };

  const handleExistingPatientChange = (patientId: string) => {
    const patient = patients?.find(p => p.id === patientId);
    if (patient) {
      setForm(prev => ({
        ...prev,
        existingPatientId: patientId,
        firstName: patient.firstName,
        lastName: patient.lastName,
        phone: patient.phone,
        email: patient.email || "",
      }));
    } else {
      setForm(prev => ({
        ...prev,
        existingPatientId: "",
        firstName: "",
        lastName: "",
        phone: "",
        email: "",
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.therapistId || !form.date || !form.startTime || !form.firstName || !form.lastName || !form.phone) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      let patientId = form.existingPatientId;

      // Create new patient if not using existing one
      if (!patientId) {
        const newPatient = await createPatientMutation.mutateAsync({
          firstName: form.firstName,
          lastName: form.lastName,
          phone: form.phone,
          email: form.email,
        });
        patientId = newPatient.id;
      }

      // Calculate end time (assume 1-hour appointments)
      const startHour = parseInt(form.startTime.split(':')[0]);
      const endTime = `${(startHour + 1).toString().padStart(2, '0')}:00`;

      const appointment: InsertAppointment = {
        therapistId: form.therapistId,
        patientId,
        date: form.date,
        startTime: form.startTime,
        endTime,
        status: "booked",
        notes: form.notes,
      };

      await createAppointmentMutation.mutateAsync(appointment);
    } catch (error) {
      console.error("Booking error:", error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md" data-testid="booking-modal">
        <DialogHeader>
          <DialogTitle>Book New Appointment</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="existingPatient">Patient</Label>
            <Select
              value={form.existingPatientId}
              onValueChange={handleExistingPatientChange}
            >
              <SelectTrigger data-testid="select-patient">
                <SelectValue placeholder="Select existing patient or add new" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Add new patient</SelectItem>
                {patients?.map((patient) => (
                  <SelectItem key={patient.id} value={patient.id}>
                    {patient.firstName} {patient.lastName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="firstName">First Name *</Label>
              <Input
                id="firstName"
                type="text"
                value={form.firstName}
                onChange={(e) => setForm(prev => ({ ...prev, firstName: e.target.value }))}
                placeholder="John"
                required
                data-testid="input-first-name"
              />
            </div>
            <div>
              <Label htmlFor="lastName">Last Name *</Label>
              <Input
                id="lastName"
                type="text"
                value={form.lastName}
                onChange={(e) => setForm(prev => ({ ...prev, lastName: e.target.value }))}
                placeholder="Doe"
                required
                data-testid="input-last-name"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="phone">Phone Number *</Label>
            <Input
              id="phone"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))}
              placeholder="(555) 123-4567"
              required
              data-testid="input-phone"
            />
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
              placeholder="john.doe@email.com"
              data-testid="input-email"
            />
          </div>

          <div>
            <Label htmlFor="therapist">Therapist *</Label>
            <Select
              value={form.therapistId}
              onValueChange={(value) => setForm(prev => ({ ...prev, therapistId: value }))}
            >
              <SelectTrigger data-testid="select-therapist">
                <SelectValue placeholder="Select therapist" />
              </SelectTrigger>
              <SelectContent>
                {therapists?.map((therapist) => (
                  <SelectItem key={therapist.id} value={therapist.id}>
                    {therapist.name} - {therapist.specialty}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                value={form.date}
                onChange={(e) => setForm(prev => ({ ...prev, date: e.target.value }))}
                required
                data-testid="input-date"
              />
            </div>
            <div>
              <Label htmlFor="time">Time *</Label>
              <Select
                value={form.startTime}
                onValueChange={(value) => setForm(prev => ({ ...prev, startTime: value }))}
              >
                <SelectTrigger data-testid="select-time">
                  <SelectValue placeholder="Select time" />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((slot) => (
                    <SelectItem key={slot.value} value={slot.value}>
                      {slot.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={form.notes}
              onChange={(e) => setForm(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Additional notes or special requirements..."
              rows={3}
              data-testid="textarea-notes"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={handleClose} data-testid="button-cancel">
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createAppointmentMutation.isPending}
              data-testid="button-book"
            >
              {createAppointmentMutation.isPending ? "Booking..." : "Book Appointment"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
