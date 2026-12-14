import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api.js";

export const AUTH_STORAGE_KEY = "medicare_auth_session";

// Load persisted token/user metadata (must still be verified with backend /api/auth/me)
function loadAuthFromStorage() {
  try {
    if (typeof localStorage !== "undefined") {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.token && parsed?.user) {
          api.setToken(parsed.token);
          return {
            user: parsed.user,
            token: parsed.token,
            hasStoredSession: true
          };
        }
      }
    }
  } catch (e) {
    console.warn("Failed to load auth session from localStorage:", e);
  }
  return { user: null, token: null, hasStoredSession: false };
}

function clearStoredAuth() {
  api.clearToken();
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}

const initialAuth = loadAuthFromStorage();

const initialState = {
  user: null,
  token: initialAuth.token,
  isAuthenticated: false,
  authChecked: !initialAuth.hasStoredSession,
  authLoading: false,
  error: null
};

// ============================================================================
// Async Thunks for Backend Authentication & Registration
// ============================================================================

export const verifySessionThunk = createAsyncThunk(
  "auth/verifySession",
  async (_, { rejectWithValue }) => {
    try {
      const saved = typeof localStorage !== "undefined" ? localStorage.getItem(AUTH_STORAGE_KEY) : null;
      const parsed = saved ? JSON.parse(saved) : null;
      if (!parsed?.token) {
        clearStoredAuth();
        return rejectWithValue("No active session");
      }

      api.setToken(parsed.token);
      const res = await api.getMe();
      if (!res?.success || !res?.user) {
        clearStoredAuth();
        return rejectWithValue("Invalid session");
      }

      if (typeof localStorage !== "undefined") {
        localStorage.setItem(
          AUTH_STORAGE_KEY,
          JSON.stringify({ token: parsed.token, user: res.user })
        );
      }

      return { user: res.user, token: parsed.token };
    } catch (err) {
      clearStoredAuth();
      return rejectWithValue(err.data?.message || err.message || "Session verification failed");
    }
  }
);

export const loginThunk = createAsyncThunk(
  "auth/login",
  async ({ username, password, role }, { rejectWithValue }) => {
    try {
      const res = await api.login({ username, password, role });
      if (!res.success || !res.token || !res.user) {
        return rejectWithValue(res.message || "Authentication failed");
      }

      if (typeof localStorage !== "undefined") {
        localStorage.setItem(
          AUTH_STORAGE_KEY,
          JSON.stringify({ token: res.token, user: res.user })
        );
      }
      api.setToken(res.token);

      return { user: res.user, token: res.token, role: res.user.role };
    } catch (err) {
      const msg = err.data?.message || err.message || "Failed to authenticate with backend server.";
      return rejectWithValue(msg);
    }
  }
);

export const registerThunk = createAsyncThunk(
  "auth/register",
  async (userData, { rejectWithValue }) => {
    try {
      const res = await api.register(userData);
      // Do not auto-authenticate; keep token clear so the user explicitly logs in
      api.clearToken();
      if (!res.success) {
        return rejectWithValue(res.message || "Registration failed");
      }
      return { user: res.user, message: res.message || "Account registered successfully." };
    } catch (err) {
      api.clearToken();
      const msg = err.data?.message || err.message || "Failed to register account.";
      return rejectWithValue(msg);
    }
  }
);

// ============================================================================
// Auth Slice
// ============================================================================

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.authChecked = true;
      state.error = null;
      clearStoredAuth();
    },
    clearAuthError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(verifySessionThunk.pending, (state) => {
        state.authLoading = true;
      })
      .addCase(verifySessionThunk.fulfilled, (state, action) => {
        state.authLoading = false;
        state.authChecked = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(verifySessionThunk.rejected, (state) => {
        state.authLoading = false;
        state.authChecked = true;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      })
      .addCase(loginThunk.pending, (state) => {
        state.authLoading = true;
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.authLoading = false;
        state.authChecked = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.authLoading = false;
        state.authChecked = true;
        state.error = action.payload || "Login failed";
      })
      .addCase(registerThunk.pending, (state) => {
        state.authLoading = true;
        state.error = null;
      })
      .addCase(registerThunk.fulfilled, (state) => {
        state.authLoading = false;
        state.error = null;
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.authLoading = false;
        state.error = action.payload || "Registration failed";
      });
  }
});

export const { logout, clearAuthError } = authSlice.actions;

// ============================================================================
// Selectors
// ============================================================================

export const selectAuth = (state) => state.auth;
export const selectUser = (state) => state.auth.user;
export const selectRole = (state) => state.auth.user?.role || null;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectAuthChecked = (state) => state.auth.authChecked;
export const selectAuthLoading = (state) => state.auth.authLoading;
export const selectAuthError = (state) => state.auth.error;

export default authSlice.reducer;
