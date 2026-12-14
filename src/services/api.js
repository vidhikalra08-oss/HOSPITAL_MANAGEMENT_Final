// MediCare Centralized API Service Client
// Uses native fetch with proxy / direct base URL support and token attachment

const API_BASE_URL = (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL) || "/api";

class ApiService {
  constructor() {
    this.token = null;
    this.loadToken();
  }

  loadToken() {
    try {
      const savedAuth = localStorage.getItem("medicare_auth_session");
      if (savedAuth) {
        const parsed = JSON.parse(savedAuth);
        this.token = parsed.token || null;
      }
    } catch {
      this.token = null;
    }
  }

  setToken(token) {
    this.token = token;
  }

  clearToken() {
    this.token = null;
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {})
    };

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    const config = {
      ...options,
      headers
    };

    try {
      const res = await fetch(url, config);
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const error = new Error(data.message || `API Error: ${res.status} ${res.statusText}`);
        error.status = res.status;
        error.data = data;
        throw error;
      }

      return data;
    } catch (err) {
      // Re-throw with descriptive info
      if (!err.status) {
        err.message = err.message || "Network request failed. Is the backend server running?";
      }
      throw err;
    }
  }

  // --- Auth APIs ---
  async login(credentials) {
    const res = await this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials)
    });
    if (res.token) {
      this.setToken(res.token);
    }
    return res;
  }

  async register(userData) {
    const res = await this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData)
    });
    if (res.token) {
      this.setToken(res.token);
    }
    return res;
  }

  async getMe() {
    return this.request("/auth/me", { method: "GET" });
  }

  // --- Patient APIs ---
  async getPatients(search = "") {
    const query = search ? `?search=${encodeURIComponent(search)}` : "";
    return this.request(`/patients${query}`, { method: "GET" });
  }

  async getPatient(id) {
    return this.request(`/patients/${id}`, { method: "GET" });
  }

  async createPatient(patientData) {
    return this.request("/patients", {
      method: "POST",
      body: JSON.stringify(patientData)
    });
  }

  async updatePatient(id, patientData) {
    return this.request(`/patients/${id}`, {
      method: "PUT",
      body: JSON.stringify(patientData)
    });
  }

  async deletePatient(id) {
    return this.request(`/patients/${id}`, { method: "DELETE" });
  }

  // --- Doctor APIs ---
  async getDoctors(department = "All") {
    const query = department && department !== "All" ? `?department=${encodeURIComponent(department)}` : "";
    return this.request(`/doctors${query}`, { method: "GET" });
  }

  async getDoctor(id) {
    return this.request(`/doctors/${id}`, { method: "GET" });
  }

  async createDoctor(doctorData) {
    return this.request("/doctors", {
      method: "POST",
      body: JSON.stringify(doctorData)
    });
  }

  async deleteDoctor(id) {
    return this.request(`/doctors/${id}`, { method: "DELETE" });
  }

  // --- Appointment APIs ---
  async getAppointments(filters = {}) {
    const params = new URLSearchParams();
    if (filters.doctor) params.append("doctor", filters.doctor);
    if (filters.patient) params.append("patient", filters.patient);
    if (filters.status && filters.status !== "All") params.append("status", filters.status);

    const qs = params.toString() ? `?${params.toString()}` : "";
    return this.request(`/appointments${qs}`, { method: "GET" });
  }

  async getAppointment(id) {
    return this.request(`/appointments/${id}`, { method: "GET" });
  }

  async createAppointment(appointmentData) {
    return this.request("/appointments", {
      method: "POST",
      body: JSON.stringify(appointmentData)
    });
  }

  async updateAppointmentStatus(id, status) {
    return this.request(`/appointments/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
  }

  async deleteAppointment(id) {
    return this.request(`/appointments/${id}`, { method: "DELETE" });
  }

  // --- Dashboard & System APIs ---
  async getDashboardStats() {
    return this.request("/dashboard/stats", { method: "GET" });
  }

  async resetDatabase() {
    return this.request("/system/reset", { method: "POST" });
  }

  async checkHealth() {
    return this.request("/health", { method: "GET" });
  }
}

export const api = new ApiService();
export default api;
