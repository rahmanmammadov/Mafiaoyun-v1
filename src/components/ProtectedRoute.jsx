import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const ProtectedRoute = ({ children }) => {
  // NEW: Destructure userProfile so we can check if they finished the Google setup
  const { user, userProfile } = useAuth();

  // Redirect to root if:
  // 1. Not logged in
  // 2. Email is not verified
  // 3. Needs to complete profile (Google user missing Nickname/Gender)
  if (!user || !user.emailVerified || userProfile?.needsProfile) {
    return <Navigate to="/" replace />;
  }

  // If they pass all checks, let them into the Game Room!
  return children;
};

export default ProtectedRoute;