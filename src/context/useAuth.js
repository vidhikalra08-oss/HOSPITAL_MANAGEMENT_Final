import { useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  selectUser,
  selectRole,
  selectIsAuthenticated,
  selectAuthChecked,
  selectAuthLoading,
  selectAuthError,
  loginThunk,
  registerThunk,
  verifySessionThunk,
  logout as logoutAction
} from "../redux/slices/authSlice";

/**
 * Custom hook connecting components to the Redux auth slice.
 */
export function useAuth() {
  const dispatch = useDispatch();

  const user = useSelector(selectUser);
  const role = useSelector(selectRole);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const authChecked = useSelector(selectAuthChecked);
  const authLoading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);

  const login = useCallback(
    async ({ username, password, role }) => {
      try {
        const actionResult = await dispatch(
          loginThunk({ username, password, role })
        ).unwrap();
        return { success: true, user: actionResult.user, role: actionResult.role };
      } catch (err) {
        return { success: false, error: err || "Authentication failed" };
      }
    },
    [dispatch]
  );

  const register = useCallback(
    async (userData) => {
      try {
        const actionResult = await dispatch(registerThunk(userData)).unwrap();
        return { success: true, user: actionResult.user, message: actionResult.message };
      } catch (err) {
        return { success: false, error: err || "Registration failed" };
      }
    },
    [dispatch]
  );

  const verifySession = useCallback(() => {
    return dispatch(verifySessionThunk());
  }, [dispatch]);

  const logout = useCallback(() => {
    dispatch(logoutAction());
  }, [dispatch]);

  return {
    user,
    role,
    isAuthenticated,
    authChecked,
    authLoading,
    error,
    login,
    register,
    verifySession,
    logout
  };
}

export default useAuth;
