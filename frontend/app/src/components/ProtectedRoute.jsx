
import React from "react";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  const userData = JSON.parse(
    sessionStorage.getItem("userData") || "null"
  );

  if (!userData || !userData.token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
