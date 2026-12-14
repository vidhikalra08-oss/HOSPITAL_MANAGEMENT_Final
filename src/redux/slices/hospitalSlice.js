import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api.js";

export const STORAGE_KEYS = {
  PATIENTS: "medicare_patients_v2",
  DOCTORS: "medicare_doctors_v2",
  APPOINTMENTS: "medicare_appointments_v2"
};

// Default seed data for initial load and fallback
export const fallbackPatients = [
  {
    id: "PAT-001",
    name: "Aarav Sharma",
    age: "34",
    gender: "Male",
    phone: "9876543210",
    email: "aarav.sharma@example.com",
    address: "B-12, Green Park Avenue, New Delhi",
    medicalHistory: "Mild hypertension, seasonal pollen allergies",
    registeredAt: "2026-10-20"
  },
  {
    id: "PAT-002",
    name: "Priya Patel",
    age: "28",
    gender: "Female",
    phone: "9123456789",
    email: "priya.patel@example.com",
    address: "45 Lotus Enclave, Sector 14, Gurugram",
    medicalHistory: "Migraine history, penicillin allergy",
    registeredAt: "2026-10-22"
  }
];

export const fallbackDoctors = [
  {
    id: "DOC-001",
    name: "Dr. Mehta",
    fullName: "Dr. Rajesh Mehta, MD (Cardiology)",
    department: "Cardiology",
    experience: "14 years",
    schedule: "Mon - Fri (09:00 AM - 02:00 PM)",
    room: "Room 101, Cardio Block",
    contact: "dr.mehta@medicare.local",
    status: "Available"
  },
  {
    id: "DOC-002",
    name: "Dr. Singh",
    fullName: "Dr. Harpreet Singh, MS (Neurology)",
    department: "Neurology",
    experience: "11 years",
    schedule: "Mon - Thu (10:00 AM - 03:30 PM)",
    room: "Room 204, Neuro Wing",
    contact: "dr.singh@medicare.local",
    status: "Available"
  }
];

export const fallbackAppointments = [
  {
    id: "APT-1001",
    patient: "Aarav Sharma",
    doctor: "Dr. Mehta",
    date: "2026-10-26",
    time: "10:00",
    reason: "Routine cardiac screening & blood pressure review",
    status: "Confirmed",
    createdAt: "2026-10-24"
  }
];

// Helper to load from LocalStorage
function loadFromStorage(key, fallback) {
  try {
    if (typeof localStorage !== "undefined") {
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    }
  } catch (e) {
    console.warn(`Failed to parse ${key} from localStorage:`, e);
  }
  return fallback;
}

// Helper to save to LocalStorage
function saveToStorage(key, data) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(key, JSON.stringify(data));
    }
  } catch (e) {
    console.error(`Failed to save ${key} to localStorage:`, e);
  }
}

// Initial state loaded from LocalStorage or default baseline
const initialState = {
  patients: loadFromStorage(STORAGE_KEYS.PATIENTS, fallbackPatients),
  doctors: loadFromStorage(STORAGE_KEYS.DOCTORS, fallbackDoctors),
  appointments: loadFromStorage(STORAGE_KEYS.APPOINTMENTS, fallbackAppointments),
  loading: false,
  apiConnected: false,
  error: null,
  notification: null
};

// ============================================================================
// Async Thunks (Handling API calls + LocalStorage + Graceful Fallback)
// ============================================================================

export const fetchInitialData = createAsyncThunk(
  "hospital/fetchInitialData",
  async (_, { rejectWithValue }) => {
    try {
      const [patRes, docRes, aptRes] = await Promise.all([
        api.getPatients(),
        api.getDoctors(),
        api.getAppointments()
      ]);

      const patients = patRes?.data && patRes.data.length > 0 ? patRes.data : null;
      const doctors = docRes?.data && docRes.data.length > 0 ? docRes.data : null;
      const appointments = aptRes?.data && aptRes.data.length > 0 ? aptRes.data : null;

      return {
        patients,
        doctors,
        appointments,
        apiConnected: true
      };
    } catch (err) {
      console.warn("Backend server on port 5000 is not reachable; operating in local mode:", err.message);
      return rejectWithValue({
        message: err.message || "Backend server not reachable on port 5000",
        apiConnected: false
      });
    }
  }
);

export const addPatientThunk = createAsyncThunk(
  "hospital/addPatient",
  async (newPatient) => {
    let created = null;
    let fromApi = false;

    try {
      const res = await api.createPatient(newPatient);
      if (res && res.data) {
        created = res.data;
        fromApi = true;
      }
    } catch (err) {
      console.warn("Backend API call failed, registering patient locally:", err.message);
    }

    if (!created) {
      created = {
        id: newPatient.id || `PAT-${String(Date.now()).slice(-4)}`,
        gender: newPatient.gender || "Other",
        email: newPatient.email || "",
        medicalHistory: newPatient.medicalHistory || "None reported",
        registeredAt: new Date().toISOString().split("T")[0],
        ...newPatient
      };
    }

    return { patient: created, fromApi };
  }
);

export const updatePatientThunk = createAsyncThunk(
  "hospital/updatePatient",
  async ({ indexOrId, updatedData }, { getState }) => {
    const { hospital } = getState();
    let targetId = typeof indexOrId === "string" ? indexOrId : null;
    if (!targetId && typeof indexOrId === "number" && hospital.patients[indexOrId]) {
      targetId = hospital.patients[indexOrId].id;
    }

    let fromApi = false;
    if (targetId) {
      try {
        await api.updatePatient(targetId, updatedData);
        fromApi = true;
      } catch (err) {
        console.warn("Backend update API failed, updating patient locally:", err.message);
      }
    }

    return { indexOrId, targetId, updatedData, fromApi };
  }
);

export const deletePatientThunk = createAsyncThunk(
  "hospital/deletePatient",
  async (indexOrId, { getState }) => {
    const { hospital } = getState();
    let targetId = typeof indexOrId === "string" ? indexOrId : null;
    let patientName = "";

    if (!targetId && typeof indexOrId === "number" && hospital.patients[indexOrId]) {
      targetId = hospital.patients[indexOrId].id;
      patientName = hospital.patients[indexOrId].name;
    } else if (targetId) {
      const found = hospital.patients.find((p) => p.id === targetId);
      if (found) patientName = found.name;
    }

    let fromApi = false;
    if (targetId) {
      try {
        await api.deletePatient(targetId);
        fromApi = true;
      } catch (err) {
        console.warn("Backend delete API failed, removing patient locally:", err.message);
      }
    }

    return { indexOrId, targetId, patientName, fromApi };
  }
);

export const addAppointmentThunk = createAsyncThunk(
  "hospital/addAppointment",
  async (newAppointment) => {
    let created = null;
    let fromApi = false;

    try {
      const res = await api.createAppointment(newAppointment);
      if (res && res.data) {
        created = res.data;
        fromApi = true;
      }
    } catch (err) {
      console.warn("Backend create appointment failed, saving locally:", err.message);
    }

    if (!created) {
      created = {
        id: newAppointment.id || `APT-${String(Date.now()).slice(-4)}`,
        status: newAppointment.status || "Pending",
        reason: newAppointment.reason || "General Consultation",
        createdAt: new Date().toISOString().split("T")[0],
        ...newAppointment
      };
    }

    return { appointment: created, fromApi };
  }
);

export const updateAppointmentStatusThunk = createAsyncThunk(
  "hospital/updateAppointmentStatus",
  async ({ indexOrId, newStatus }, { getState }) => {
    const { hospital } = getState();
    let targetId = typeof indexOrId === "string" ? indexOrId : null;
    if (!targetId && typeof indexOrId === "number" && hospital.appointments[indexOrId]) {
      targetId = hospital.appointments[indexOrId].id;
    }

    let fromApi = false;
    if (targetId) {
      try {
        await api.updateAppointmentStatus(targetId, newStatus);
        fromApi = true;
      } catch (err) {
        console.warn("Backend status update API failed, updating appointment locally:", err.message);
      }
    }

    return { indexOrId, targetId, newStatus, fromApi };
  }
);

export const deleteAppointmentThunk = createAsyncThunk(
  "hospital/deleteAppointment",
  async (indexOrId, { getState }) => {
    const { hospital } = getState();
    let targetId = typeof indexOrId === "string" ? indexOrId : null;
    if (!targetId && typeof indexOrId === "number" && hospital.appointments[indexOrId]) {
      targetId = hospital.appointments[indexOrId].id;
    }

    let fromApi = false;
    if (targetId) {
      try {
        await api.deleteAppointment(targetId);
        fromApi = true;
      } catch (err) {
        console.warn("Backend delete appointment failed, removing appointment locally:", err.message);
      }
    }

    return { indexOrId, targetId, fromApi };
  }
);

export const addDoctorThunk = createAsyncThunk(
  "hospital/addDoctor",
  async (newDoctor) => {
    let created = null;
    let fromApi = false;

    try {
      const res = await api.createDoctor(newDoctor);
      if (res && res.data) {
        created = res.data;
        fromApi = true;
      }
    } catch (err) {
      console.warn("Backend create doctor failed, adding locally:", err.message);
    }

    if (!created) {
      created = {
        id: newDoctor.id || `DOC-${String(Date.now()).slice(-4)}`,
        status: "Available",
        ...newDoctor
      };
    }

    return { doctor: created, fromApi };
  }
);

export const deleteDoctorThunk = createAsyncThunk(
  "hospital/deleteDoctor",
  async (idOrIndex, { getState }) => {
    const { hospital } = getState();
    let targetId = typeof idOrIndex === "string" ? idOrIndex : null;
    if (!targetId && typeof idOrIndex === "number" && hospital.doctors[idOrIndex]) {
      targetId = hospital.doctors[idOrIndex].id;
    }

    let fromApi = false;
    if (targetId) {
      try {
        await api.deleteDoctor(targetId);
        fromApi = true;
      } catch (err) {
        console.warn("Backend delete doctor failed, deleting locally:", err.message);
      }
    }

    return { idOrIndex, targetId, fromApi };
  }
);

export const resetToSampleDataThunk = createAsyncThunk(
  "hospital/resetToSampleData",
  async () => {
    let fromApi = false;
    try {
      await api.resetDatabase();
      fromApi = true;
    } catch (e) {
      console.warn("Backend reset failed, clearing local cache:", e);
    }

    localStorage.removeItem(STORAGE_KEYS.PATIENTS);
    localStorage.removeItem(STORAGE_KEYS.DOCTORS);
    localStorage.removeItem(STORAGE_KEYS.APPOINTMENTS);

    saveToStorage(STORAGE_KEYS.PATIENTS, fallbackPatients);
    saveToStorage(STORAGE_KEYS.DOCTORS, fallbackDoctors);
    saveToStorage(STORAGE_KEYS.APPOINTMENTS, fallbackAppointments);

    return {
      patients: fallbackPatients,
      doctors: fallbackDoctors,
      appointments: fallbackAppointments,
      fromApi
    };
  }
);

// ============================================================================
// Hospital Slice
// ============================================================================

export const hospitalSlice = createSlice({
  name: "hospital",
  initialState,
  reducers: {
    setNotification: (state, action) => {
      const { message, type = "success" } = action.payload || {};
      state.notification = { message, type, id: Date.now() };
    },
    clearNotification: (state) => {
      state.notification = null;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    setApiConnected: (state, action) => {
      state.apiConnected = action.payload;
    }
  },
  extraReducers: (builder) => {
    // fetchInitialData
    builder
      .addCase(fetchInitialData.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchInitialData.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.patients) {
          state.patients = action.payload.patients;
          saveToStorage(STORAGE_KEYS.PATIENTS, action.payload.patients);
        }
        if (action.payload.doctors) {
          state.doctors = action.payload.doctors;
          saveToStorage(STORAGE_KEYS.DOCTORS, action.payload.doctors);
        }
        if (action.payload.appointments) {
          state.appointments = action.payload.appointments;
          saveToStorage(STORAGE_KEYS.APPOINTMENTS, action.payload.appointments);
        }
        state.apiConnected = true;
        state.error = null;
      })
      .addCase(fetchInitialData.rejected, (state, action) => {
        state.loading = false;
        state.apiConnected = false;
        // Keep existing LocalStorage/fallback data
      });

    // addPatientThunk
    builder
      .addCase(addPatientThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addPatientThunk.fulfilled, (state, action) => {
        state.loading = false;
        const { patient, fromApi } = action.payload;
        state.patients.unshift(patient);
        saveToStorage(STORAGE_KEYS.PATIENTS, state.patients);
        if (fromApi) state.apiConnected = true;

        const infoNote = fromApi ? "" : " (saved locally)";
        state.notification = {
          message: `Patient "${patient.name}" registered successfully!${infoNote}`,
          type: "success",
          id: Date.now()
        };
      })
      .addCase(addPatientThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
        state.notification = {
          message: action.error.message || "Failed to register patient",
          type: "error",
          id: Date.now()
        };
      });

    // updatePatientThunk
    builder.addCase(updatePatientThunk.fulfilled, (state, action) => {
      const { indexOrId, updatedData, fromApi } = action.payload;
      if (fromApi) state.apiConnected = true;

      let idx = -1;
      if (typeof indexOrId === "number") {
        idx = indexOrId;
      } else {
        idx = state.patients.findIndex((p) => p.id === indexOrId);
      }

      if (idx !== -1) {
        state.patients[idx] = { ...state.patients[idx], ...updatedData };
        saveToStorage(STORAGE_KEYS.PATIENTS, state.patients);
      }

      state.notification = {
        message: "Patient details updated successfully!",
        type: "success",
        id: Date.now()
      };
    });

    // deletePatientThunk
    builder.addCase(deletePatientThunk.fulfilled, (state, action) => {
      const { indexOrId, targetId, patientName, fromApi } = action.payload;
      if (fromApi) state.apiConnected = true;

      if (typeof indexOrId === "number") {
        state.patients.splice(indexOrId, 1);
      } else {
        state.patients = state.patients.filter((p) => p.id !== (targetId || indexOrId));
      }
      saveToStorage(STORAGE_KEYS.PATIENTS, state.patients);

      state.notification = {
        message: patientName
          ? `Patient "${patientName}" removed from registry.`
          : "Patient removed from registry.",
        type: "info",
        id: Date.now()
      };
    });

    // addAppointmentThunk
    builder
      .addCase(addAppointmentThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addAppointmentThunk.fulfilled, (state, action) => {
        state.loading = false;
        const { appointment, fromApi } = action.payload;
        state.appointments.unshift(appointment);
        saveToStorage(STORAGE_KEYS.APPOINTMENTS, state.appointments);
        if (fromApi) state.apiConnected = true;

        const infoNote = fromApi ? "" : " (saved locally)";
        state.notification = {
          message: `Appointment booked for "${appointment.patient}" with ${appointment.doctor}!${infoNote}`,
          type: "success",
          id: Date.now()
        };
      })
      .addCase(addAppointmentThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
        state.notification = {
          message: action.error.message || "Failed to book appointment",
          type: "error",
          id: Date.now()
        };
      });

    // updateAppointmentStatusThunk
    builder.addCase(updateAppointmentStatusThunk.fulfilled, (state, action) => {
      const { indexOrId, newStatus, fromApi } = action.payload;
      if (fromApi) state.apiConnected = true;

      let idx = -1;
      if (typeof indexOrId === "number") {
        idx = indexOrId;
      } else {
        idx = state.appointments.findIndex((a) => a.id === indexOrId);
      }

      if (idx !== -1) {
        state.appointments[idx].status = newStatus;
        saveToStorage(STORAGE_KEYS.APPOINTMENTS, state.appointments);
      }

      state.notification = {
        message: `Appointment marked as ${newStatus}!`,
        type: "success",
        id: Date.now()
      };
    });

    // deleteAppointmentThunk
    builder.addCase(deleteAppointmentThunk.fulfilled, (state, action) => {
      const { indexOrId, targetId, fromApi } = action.payload;
      if (fromApi) state.apiConnected = true;

      if (typeof indexOrId === "number") {
        state.appointments.splice(indexOrId, 1);
      } else {
        state.appointments = state.appointments.filter((a) => a.id !== (targetId || indexOrId));
      }
      saveToStorage(STORAGE_KEYS.APPOINTMENTS, state.appointments);

      state.notification = {
        message: "Appointment removed.",
        type: "info",
        id: Date.now()
      };
    });

    // addDoctorThunk
    builder.addCase(addDoctorThunk.fulfilled, (state, action) => {
      const { doctor, fromApi } = action.payload;
      state.doctors.push(doctor);
      saveToStorage(STORAGE_KEYS.DOCTORS, state.doctors);
      if (fromApi) state.apiConnected = true;

      state.notification = {
        message: `Doctor "${doctor.name}" added successfully!`,
        type: "success",
        id: Date.now()
      };
    });

    // deleteDoctorThunk
    builder.addCase(deleteDoctorThunk.fulfilled, (state, action) => {
      const { idOrIndex, targetId, fromApi } = action.payload;
      if (fromApi) state.apiConnected = true;

      if (typeof idOrIndex === "number") {
        state.doctors.splice(idOrIndex, 1);
      } else {
        state.doctors = state.doctors.filter((d) => d.id !== (targetId || idOrIndex));
      }
      saveToStorage(STORAGE_KEYS.DOCTORS, state.doctors);

      state.notification = {
        message: "Doctor record deleted.",
        type: "info",
        id: Date.now()
      };
    });

    // resetToSampleDataThunk
    builder.addCase(resetToSampleDataThunk.fulfilled, (state, action) => {
      state.patients = action.payload.patients;
      state.doctors = action.payload.doctors;
      state.appointments = action.payload.appointments;
      if (action.payload.fromApi) state.apiConnected = true;

      state.notification = {
        message: "Database reset to evaluation demo seed data.",
        type: "info",
        id: Date.now()
      };
    });
  }
});

export const { setNotification, clearNotification, setError, setApiConnected } = hospitalSlice.actions;

// ============================================================================
// Selectors
// ============================================================================

export const selectHospitalState = (state) => state.hospital;
export const selectPatients = (state) => state.hospital.patients;
export const selectDoctors = (state) => state.hospital.doctors;
export const selectAppointments = (state) => state.hospital.appointments;
export const selectLoading = (state) => state.hospital.loading;
export const selectError = (state) => state.hospital.error;
export const selectNotification = (state) => state.hospital.notification;
export const selectApiConnected = (state) => state.hospital.apiConnected;

export const selectHospitalStats = (state) => {
  const { patients = [], doctors = [], appointments = [] } = state.hospital;
  const pending = appointments.filter((a) => a.status === "Pending").length;
  const confirmed = appointments.filter((a) => a.status === "Confirmed").length;
  const completed = appointments.filter((a) => a.status === "Completed").length;
  const today = appointments.filter((a) => a.date === "2026-10-26").length;

  return {
    totalPatients: patients.length,
    totalDoctors: doctors.length,
    totalAppointments: appointments.length,
    pendingAppointments: pending,
    confirmedAppointments: confirmed,
    completedAppointments: completed,
    todayAppointments: today
  };
};

export default hospitalSlice.reducer;
