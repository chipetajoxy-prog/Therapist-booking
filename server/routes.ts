import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTherapistSchema, insertPatientSchema, insertAppointmentSchema, updateAppointmentSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Therapists routes
  app.get("/api/therapists", async (req, res) => {
    try {
      const therapists = await storage.getTherapists();
      res.json(therapists);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch therapists" });
    }
  });

  app.get("/api/therapists/:id", async (req, res) => {
    try {
      const therapist = await storage.getTherapist(req.params.id);
      if (!therapist) {
        return res.status(404).json({ message: "Therapist not found" });
      }
      res.json(therapist);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch therapist" });
    }
  });

  app.post("/api/therapists", async (req, res) => {
    try {
      const validatedData = insertTherapistSchema.parse(req.body);
      const therapist = await storage.createTherapist(validatedData);
      res.status(201).json(therapist);
    } catch (error) {
      res.status(400).json({ message: "Invalid therapist data" });
    }
  });

  app.put("/api/therapists/:id", async (req, res) => {
    try {
      const validatedData = insertTherapistSchema.partial().parse(req.body);
      const therapist = await storage.updateTherapist(req.params.id, validatedData);
      if (!therapist) {
        return res.status(404).json({ message: "Therapist not found" });
      }
      res.json(therapist);
    } catch (error) {
      res.status(400).json({ message: "Invalid therapist data" });
    }
  });

  app.delete("/api/therapists/:id", async (req, res) => {
    try {
      const success = await storage.deleteTherapist(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Therapist not found" });
      }
      res.json({ message: "Therapist deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete therapist" });
    }
  });

  // Patients routes
  app.get("/api/patients", async (req, res) => {
    try {
      const patients = await storage.getPatients();
      res.json(patients);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch patients" });
    }
  });

  app.get("/api/patients/:id", async (req, res) => {
    try {
      const patient = await storage.getPatient(req.params.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      res.json(patient);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch patient" });
    }
  });

  app.post("/api/patients", async (req, res) => {
    try {
      const validatedData = insertPatientSchema.parse(req.body);
      const patient = await storage.createPatient(validatedData);
      res.status(201).json(patient);
    } catch (error) {
      res.status(400).json({ message: "Invalid patient data" });
    }
  });

  app.put("/api/patients/:id", async (req, res) => {
    try {
      const validatedData = insertPatientSchema.partial().parse(req.body);
      const patient = await storage.updatePatient(req.params.id, validatedData);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      res.json(patient);
    } catch (error) {
      res.status(400).json({ message: "Invalid patient data" });
    }
  });

  // Appointments routes
  app.get("/api/appointments", async (req, res) => {
    try {
      const { date, therapistId } = req.query;
      let appointments;
      
      if (date) {
        appointments = await storage.getAppointmentsByDate(date as string);
      } else if (therapistId) {
        appointments = await storage.getAppointmentsByTherapist(
          therapistId as string,
          date as string | undefined
        );
      } else {
        appointments = await storage.getAppointments();
      }
      
      res.json(appointments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch appointments" });
    }
  });

  app.get("/api/appointments/:id", async (req, res) => {
    try {
      const appointment = await storage.getAppointment(req.params.id);
      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }
      res.json(appointment);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch appointment" });
    }
  });

  app.post("/api/appointments", async (req, res) => {
    try {
      const validatedData = insertAppointmentSchema.parse(req.body);
      
      // Check slot availability
      const isAvailable = await storage.checkSlotAvailability(
        validatedData.therapistId,
        validatedData.date,
        validatedData.startTime,
        validatedData.endTime
      );
      
      if (!isAvailable) {
        return res.status(409).json({ message: "Time slot is not available" });
      }
      
      const appointment = await storage.createAppointment(validatedData);
      res.status(201).json(appointment);
    } catch (error) {
      res.status(400).json({ message: "Invalid appointment data" });
    }
  });

  app.put("/api/appointments/:id", async (req, res) => {
    try {
      const validatedData = updateAppointmentSchema.parse(req.body);
      
      // If updating time/date/therapist, check availability
      if (validatedData.therapistId && validatedData.date && validatedData.startTime && validatedData.endTime) {
        const isAvailable = await storage.checkSlotAvailability(
          validatedData.therapistId,
          validatedData.date,
          validatedData.startTime,
          validatedData.endTime
        );
        
        if (!isAvailable) {
          return res.status(409).json({ message: "Time slot is not available" });
        }
      }
      
      const appointment = await storage.updateAppointment(req.params.id, validatedData);
      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }
      res.json(appointment);
    } catch (error) {
      res.status(400).json({ message: "Invalid appointment data" });
    }
  });

  app.delete("/api/appointments/:id", async (req, res) => {
    try {
      const success = await storage.deleteAppointment(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Appointment not found" });
      }
      res.json({ message: "Appointment deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete appointment" });
    }
  });

  // Check slot availability
  app.post("/api/appointments/check-availability", async (req, res) => {
    try {
      const { therapistId, date, startTime, endTime } = req.body;
      
      if (!therapistId || !date || !startTime || !endTime) {
        return res.status(400).json({ message: "Missing required parameters" });
      }
      
      const isAvailable = await storage.checkSlotAvailability(therapistId, date, startTime, endTime);
      res.json({ available: isAvailable });
    } catch (error) {
      res.status(500).json({ message: "Failed to check availability" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const todayAppointments = await storage.getAppointmentsByDate(today);
      const therapists = await storage.getTherapists();
      const patients = await storage.getPatients();
      const allAppointments = await storage.getAppointments();
      
      const stats = {
        todayAppointments: todayAppointments.length,
        activeTherapists: therapists.length,
        totalPatients: patients.length,
        totalAppointments: allAppointments.length,
      };
      
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
