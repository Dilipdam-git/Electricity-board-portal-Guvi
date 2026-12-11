
//import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import React, { useEffect } from "react";
import { startSessionTimer } from "./api/axiosConfig";

import Home from "./components/screens/Home";
import Header from "./components/Header";
import EditApplicant from "./components/screens/EditApplicant";
import Stats from "./components/screens/Stats";
import LoginScreen from "./components/screens/LoginScreen";
import ProtectedRoute from "./components/ProtectedRoute";
function App() {
  useEffect(() => {
  startSessionTimer();
}, []);
  return (
    <BrowserRouter>
      <Header />

      <Routes>
        {/* Public route */}
        <Route path="/login" element={<LoginScreen />} />

        {/* Protected routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />

        <Route
          path="/editApplicant/:id"
          element={
            <ProtectedRoute>
              <EditApplicant />
            </ProtectedRoute>
          }
        />

        <Route
          path="/StatisticsCollection/"
          element={
            <ProtectedRoute>
              <Stats />
            </ProtectedRoute>
          }
        />

        {/* Unknown routes */}
        <Route path="*" element={<div className="container mt-4">Page not found</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
