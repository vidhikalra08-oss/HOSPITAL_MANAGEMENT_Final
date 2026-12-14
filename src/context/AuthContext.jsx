import React, { useEffect } from "react";
import AuthContextInstance from "./AuthContextInstance";
import useAuth from "./useAuth";

/**
 * AuthProvider bridges to Redux Toolkit and verifies any saved JWT on startup.
 */
export function AuthProvider({ children }) {
  const authData = useAuth();
  const { authChecked, verifySession } = authData;

  useEffect(() => {
    if (!authChecked) {
      verifySession();
    }
  }, [authChecked, verifySession]);

  return (
    <AuthContextInstance.Provider value={authData}>
      {children}
    </AuthContextInstance.Provider>
  );
}

export default AuthContextInstance;
