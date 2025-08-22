import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState } from "react";
import type { Therapist, AppointmentWithDetails } from "@shared/schema";

interface ScheduleGridProps {
  onSlotClick: (value: boolean) => void;
}

const timeSlots = [
  { value: "09:00", label: "9:00" },
  { value: "10:00", label: "10:00" },
  { value: "11:00", label: "11:00" },
  { value: "13:00", label: "1:00" },
  { value: "14:00", label: "2:00" },
  { value: "15:00", label: "3:00" },
  { value: "16:00", label: "4:00" },
  { value: "17:00", label: "5:00" },
];

export default function ScheduleGrid({ onSlotClick }: ScheduleGridProps) {
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  const { data: therapists, isLoading: therapistsLoading } = useQuery<Therapist[]>({
    queryKey: ["/api/therapists"],
  });

  const { data: appointments, isLoading: appointmentsLoading } = useQuery<AppointmentWithDetails[]>({
    queryKey: ["/api/appointments", selectedDate],
  });

  const getSlotStatus = (therapistId: string, timeSlot: string) => {
    if (!appointments) return "available";
    
    const appointment = appointments.find(
      (apt: AppointmentWithDetails) => apt.therapistId === therapistId && apt.startTime === timeSlot
    );
    
    if (!appointment) return "available";
    return appointment.status === "booked" ? "booked" : "pending";
  };

  const getPatientInitials = (therapistId: string, timeSlot: string) => {
    if (!appointments) return "";
    
    const appointment = appointments.find(
      (apt: AppointmentWithDetails) => apt.therapistId === therapistId && apt.startTime === timeSlot
    );
    
    if (!appointment) return "";
    const { firstName, lastName } = appointment.patient;
    return `${firstName.charAt(0)}. ${lastName}`;
  };

  if (therapistsLoading || appointmentsLoading) {
    return (
      <Card className="bg-white">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded"></div>
            <div className="grid grid-cols-9 gap-2">
              {Array.from({ length: 27 }).map((_, i) => (
                <div key={i} className="h-12 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white" data-testid="schedule-grid">
      <div className="border-b border-gray-200 p-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-900">Today's Schedule</h2>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-3 h-3 bg-available rounded-full"></div>
              <span>Available</span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-3 h-3 bg-booked rounded-full"></div>
              <span>Booked</span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-3 h-3 bg-pending rounded-full"></div>
              <span>Pending</span>
            </div>
            <Select value={selectedDate} onValueChange={setSelectedDate}>
              <SelectTrigger className="w-32" data-testid="select-date">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={new Date().toISOString().split('T')[0]}>Today</SelectItem>
                <SelectItem value={new Date(Date.now() + 86400000).toISOString().split('T')[0]}>Tomorrow</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <CardContent className="p-6">
        {/* Time slots header */}
        <div className="grid grid-cols-9 gap-2 mb-4">
          <div className="font-medium text-sm text-muted">Therapist</div>
          {timeSlots.map((slot) => (
            <div key={slot.value} className="text-center font-medium text-sm text-muted">
              {slot.label}
            </div>
          ))}
        </div>

        {/* Therapist rows */}
        <div className="space-y-3">
          {therapists?.map((therapist) => (
            <div key={therapist.id} className="grid grid-cols-9 gap-2 items-center" data-testid={`therapist-row-${therapist.id}`}>
              <div className="flex items-center space-x-3">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={therapist.avatar || ""} alt={therapist.name} />
                  <AvatarFallback>{therapist.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-sm" data-testid={`therapist-name-${therapist.id}`}>
                    {therapist.name}
                  </p>
                  <p className="text-xs text-muted" data-testid={`therapist-specialty-${therapist.id}`}>
                    {therapist.specialty}
                  </p>
                </div>
              </div>

              {timeSlots.map((slot) => {
                const status = getSlotStatus(therapist.id, slot.value);
                const patientName = getPatientInitials(therapist.id, slot.value);

                return (
                  <div key={slot.value} className="h-12 border rounded-lg flex items-center justify-center">
                    {status === "available" ? (
                      <Button
                        variant="ghost"
                        className="w-full h-full slot-available border-available/30"
                        onClick={() => onSlotClick(true)}
                        data-testid={`slot-${therapist.id}-${slot.value}`}
                      >
                        <span className="sr-only">Available slot at {slot.label}</span>
                      </Button>
                    ) : (
                      <div 
                        className={`w-full h-full flex items-center justify-center cursor-pointer border rounded-lg ${
                          status === "booked" ? "slot-booked" : "slot-pending"
                        }`}
                        data-testid={`booked-slot-${therapist.id}-${slot.value}`}
                      >
                        <span className={`text-xs font-medium ${
                          status === "booked" ? "text-booked" : "text-pending"
                        }`}>
                          {patientName}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {(!therapists || therapists.length === 0) && (
          <div className="text-center py-8 text-muted" data-testid="empty-therapists">
            No therapists found
          </div>
        )}
      </CardContent>
    </Card>
  );
}
