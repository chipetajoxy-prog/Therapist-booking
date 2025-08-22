import { type Therapist, type InsertTherapist, type Patient, type InsertPatient, type Appointment, type InsertAppointment, type UpdateAppointment, type AppointmentWithDetails } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Therapists
  getTherapists(): Promise<Therapist[]>;
  getTherapist(id: string): Promise<Therapist | undefined>;
  createTherapist(therapist: InsertTherapist): Promise<Therapist>;
  updateTherapist(id: string, therapist: Partial<InsertTherapist>): Promise<Therapist | undefined>;
  deleteTherapist(id: string): Promise<boolean>;

  // Patients
  getPatients(): Promise<Patient[]>;
  getPatient(id: string): Promise<Patient | undefined>;
  getPatientByName(firstName: string, lastName: string): Promise<Patient | undefined>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  updatePatient(id: string, patient: Partial<InsertPatient>): Promise<Patient | undefined>;

  // Appointments
  getAppointments(): Promise<AppointmentWithDetails[]>;
  getAppointment(id: string): Promise<AppointmentWithDetails | undefined>;
  getAppointmentsByDate(date: string): Promise<AppointmentWithDetails[]>;
  getAppointmentsByTherapist(therapistId: string, date?: string): Promise<AppointmentWithDetails[]>;
  createAppointment(appointment: InsertAppointment): Promise<AppointmentWithDetails>;
  updateAppointment(id: string, appointment: UpdateAppointment): Promise<AppointmentWithDetails | undefined>;
  deleteAppointment(id: string): Promise<boolean>;
  checkSlotAvailability(therapistId: string, date: string, startTime: string, endTime: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private therapists: Map<string, Therapist>;
  private patients: Map<string, Patient>;
  private appointments: Map<string, Appointment>;

  constructor() {
    this.therapists = new Map();
    this.patients = new Map();
    this.appointments = new Map();
    this.initializeData();
  }

  private initializeData() {
    // Initialize with some therapists
    const sampleTherapists: (Omit<Therapist, 'id'>)[] = [
      {
        name: "Dr. Michael Chen",
        specialty: "Physical Therapy",
        email: "michael.chen@therapy.com",
        phone: "(555) 123-4567",
        avatar: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=40&h=40",
        isActive: 1,
      },
      {
        name: "Dr. Sarah Martinez",
        specialty: "Occupational Therapy",
        email: "sarah.martinez@therapy.com",
        phone: "(555) 234-5678",
        avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=40&h=40",
        isActive: 1,
      },
      {
        name: "Dr. James Rodriguez",
        specialty: "Speech Therapy",
        email: "james.rodriguez@therapy.com",
        phone: "(555) 345-6789",
        avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=40&h=40",
        isActive: 1,
      },
    ];

    sampleTherapists.forEach(therapist => {
      const id = randomUUID();
      this.therapists.set(id, { ...therapist, id });
    });
  }

  // Therapists
  async getTherapists(): Promise<Therapist[]> {
    return Array.from(this.therapists.values()).filter(t => t.isActive === 1);
  }

  async getTherapist(id: string): Promise<Therapist | undefined> {
    return this.therapists.get(id);
  }

  async createTherapist(insertTherapist: InsertTherapist): Promise<Therapist> {
    const id = randomUUID();
    const therapist: Therapist = { ...insertTherapist, id, avatar: insertTherapist.avatar || null, isActive: insertTherapist.isActive || 1 };
    this.therapists.set(id, therapist);
    return therapist;
  }

  async updateTherapist(id: string, update: Partial<InsertTherapist>): Promise<Therapist | undefined> {
    const therapist = this.therapists.get(id);
    if (!therapist) return undefined;
    
    const updated = { ...therapist, ...update };
    this.therapists.set(id, updated);
    return updated;
  }

  async deleteTherapist(id: string): Promise<boolean> {
    const therapist = this.therapists.get(id);
    if (!therapist) return false;
    
    // Soft delete by setting isActive to 0
    therapist.isActive = 0;
    this.therapists.set(id, therapist);
    return true;
  }

  // Patients
  async getPatients(): Promise<Patient[]> {
    return Array.from(this.patients.values());
  }

  async getPatient(id: string): Promise<Patient | undefined> {
    return this.patients.get(id);
  }

  async getPatientByName(firstName: string, lastName: string): Promise<Patient | undefined> {
    return Array.from(this.patients.values()).find(
      p => p.firstName.toLowerCase() === firstName.toLowerCase() && 
          p.lastName.toLowerCase() === lastName.toLowerCase()
    );
  }

  async createPatient(insertPatient: InsertPatient): Promise<Patient> {
    const id = randomUUID();
    const patient: Patient = { ...insertPatient, id, email: insertPatient.email || null, dateOfBirth: insertPatient.dateOfBirth || null, notes: insertPatient.notes || null };
    this.patients.set(id, patient);
    return patient;
  }

  async updatePatient(id: string, update: Partial<InsertPatient>): Promise<Patient | undefined> {
    const patient = this.patients.get(id);
    if (!patient) return undefined;
    
    const updated = { ...patient, ...update };
    this.patients.set(id, updated);
    return updated;
  }

  // Appointments
  private async getAppointmentWithDetails(appointment: Appointment): Promise<AppointmentWithDetails> {
    const therapist = await this.getTherapist(appointment.therapistId);
    const patient = await this.getPatient(appointment.patientId);
    
    if (!therapist || !patient) {
      throw new Error('Therapist or patient not found');
    }
    
    return {
      ...appointment,
      therapist,
      patient,
    };
  }

  async getAppointments(): Promise<AppointmentWithDetails[]> {
    const appointments = Array.from(this.appointments.values());
    return Promise.all(appointments.map(a => this.getAppointmentWithDetails(a)));
  }

  async getAppointment(id: string): Promise<AppointmentWithDetails | undefined> {
    const appointment = this.appointments.get(id);
    if (!appointment) return undefined;
    
    return this.getAppointmentWithDetails(appointment);
  }

  async getAppointmentsByDate(date: string): Promise<AppointmentWithDetails[]> {
    const appointments = Array.from(this.appointments.values()).filter(a => a.date === date);
    return Promise.all(appointments.map(a => this.getAppointmentWithDetails(a)));
  }

  async getAppointmentsByTherapist(therapistId: string, date?: string): Promise<AppointmentWithDetails[]> {
    const appointments = Array.from(this.appointments.values()).filter(a => {
      if (a.therapistId !== therapistId) return false;
      if (date && a.date !== date) return false;
      return true;
    });
    return Promise.all(appointments.map(a => this.getAppointmentWithDetails(a)));
  }

  async createAppointment(insertAppointment: InsertAppointment): Promise<AppointmentWithDetails> {
    const id = randomUUID();
    const appointment: Appointment = {
      ...insertAppointment,
      id,
      status: insertAppointment.status || "booked",
      notes: insertAppointment.notes || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.appointments.set(id, appointment);
    return this.getAppointmentWithDetails(appointment);
  }

  async updateAppointment(id: string, update: UpdateAppointment): Promise<AppointmentWithDetails | undefined> {
    const appointment = this.appointments.get(id);
    if (!appointment) return undefined;
    
    const updated: Appointment = {
      ...appointment,
      ...update,
      updatedAt: new Date(),
    };
    this.appointments.set(id, updated);
    return this.getAppointmentWithDetails(updated);
  }

  async deleteAppointment(id: string): Promise<boolean> {
    return this.appointments.delete(id);
  }

  async checkSlotAvailability(therapistId: string, date: string, startTime: string, endTime: string): Promise<boolean> {
    const existingAppointments = Array.from(this.appointments.values()).filter(a => 
      a.therapistId === therapistId && 
      a.date === date && 
      a.status !== 'cancelled'
    );

    for (const appointment of existingAppointments) {
      // Check for time overlap
      const existingStart = appointment.startTime;
      const existingEnd = appointment.endTime;
      
      if (
        (startTime >= existingStart && startTime < existingEnd) ||
        (endTime > existingStart && endTime <= existingEnd) ||
        (startTime <= existingStart && endTime >= existingEnd)
      ) {
        return false; // Slot is not available
      }
    }

    return true; // Slot is available
  }
}

export const storage = new MemStorage();
