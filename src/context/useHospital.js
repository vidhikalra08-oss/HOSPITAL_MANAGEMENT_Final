import { useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  selectPatients,
  selectDoctors,
  selectAppointments,
  selectHospitalStats,
  selectLoading,
  selectApiConnected,
  selectError,
  selectNotification,
  setNotification,
  clearNotification,
  fetchInitialData,
  addPatientThunk,
  updatePatientThunk,
  deletePatientThunk,
  addAppointmentThunk,
  updateAppointmentStatusThunk,
  deleteAppointmentThunk,
  addDoctorThunk,
  deleteDoctorThunk,
  resetToSampleDataThunk
} from "../redux/slices/hospitalSlice";

/**
 * Custom hook connecting components to the Redux hospital slice.
 * Preserves the exact interface previously provided by HospitalContext,
 * ensuring seamless backward compatibility without duplicate sources of truth.
 */
export function useHospital() {
  const dispatch = useDispatch();

  const patients = useSelector(selectPatients);
  const doctors = useSelector(selectDoctors);
  const appointments = useSelector(selectAppointments);
  const stats = useSelector(selectHospitalStats);
  const loading = useSelector(selectLoading);
  const apiConnected = useSelector(selectApiConnected);
  const error = useSelector(selectError);
  const notification = useSelector(selectNotification);

  const showNotification = useCallback(
    (message, type = "success", duration = 4000) => {
      dispatch(setNotification({ message, type }));
      setTimeout(() => {
        dispatch(clearNotification());
      }, duration);
    },
    [dispatch]
  );

  const handleClearNotification = useCallback(() => {
    dispatch(clearNotification());
  }, [dispatch]);

  const refreshFromApi = useCallback(() => {
    return dispatch(fetchInitialData());
  }, [dispatch]);

  const addPatient = useCallback(
    async (newPatient) => {
      try {
        const actionResult = await dispatch(addPatientThunk(newPatient)).unwrap();
        return { success: true, patient: actionResult.patient };
      } catch (err) {
        return { success: false, error: err?.message || "Failed to register patient" };
      }
    },
    [dispatch]
  );

  const updatePatient = useCallback(
    (indexOrId, updatedData) => {
      return dispatch(updatePatientThunk({ indexOrId, updatedData }));
    },
    [dispatch]
  );

  const deletePatient = useCallback(
    (indexOrId) => {
      return dispatch(deletePatientThunk(indexOrId));
    },
    [dispatch]
  );

  const addAppointment = useCallback(
    async (newAppointment) => {
      try {
        const actionResult = await dispatch(addAppointmentThunk(newAppointment)).unwrap();
        return { success: true, appointment: actionResult.appointment };
      } catch (err) {
        return { success: false, error: err?.message || "Failed to book appointment" };
      }
    },
    [dispatch]
  );

  const updateAppointmentStatus = useCallback(
    (indexOrId, newStatus) => {
      return dispatch(updateAppointmentStatusThunk({ indexOrId, newStatus }));
    },
    [dispatch]
  );

  const deleteAppointment = useCallback(
    (indexOrId) => {
      return dispatch(deleteAppointmentThunk(indexOrId));
    },
    [dispatch]
  );

  const addDoctor = useCallback(
    (newDoctor) => {
      return dispatch(addDoctorThunk(newDoctor));
    },
    [dispatch]
  );

  const deleteDoctor = useCallback(
    (idOrIndex) => {
      return dispatch(deleteDoctorThunk(idOrIndex));
    },
    [dispatch]
  );

  const resetToSampleData = useCallback(() => {
    return dispatch(resetToSampleDataThunk());
  }, [dispatch]);

  return {
    patients,
    doctors,
    appointments,
    stats,
    loading,
    apiConnected,
    error,
    notification,
    showNotification,
    clearNotification: handleClearNotification,
    refreshFromApi,
    addPatient,
    updatePatient,
    deletePatient,
    addAppointment,
    updateAppointmentStatus,
    deleteAppointment,
    addDoctor,
    deleteDoctor,
    resetToSampleData
  };
}

export default useHospital;
