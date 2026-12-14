import { configureStore } from "@reduxjs/toolkit";
import hospitalReducer from "./slices/hospitalSlice.js";
import authReducer from "./slices/authSlice.js";

export const store = configureStore({
  reducer: {
    hospital: hospitalReducer,
    auth: authReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false
    })
});

export default store;
