import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchInitialData } from "../redux/slices/hospitalSlice";
import { selectIsAuthenticated } from "../redux/slices/authSlice";
import HospitalContextInstance from "./HospitalContextInstance";
import useHospital from "./useHospital";

/**
 * HospitalProvider bridges to Redux Toolkit.
 * Dispatches initial data fetch on mount and re-syncs once authenticated.
 */
export function HospitalProvider({ children }) {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const hospitalData = useHospital();

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchInitialData());
    }
  }, [dispatch, isAuthenticated]);

  return (
    <HospitalContextInstance.Provider value={hospitalData}>
      {children}
    </HospitalContextInstance.Provider>
  );
}

export default HospitalContextInstance;
