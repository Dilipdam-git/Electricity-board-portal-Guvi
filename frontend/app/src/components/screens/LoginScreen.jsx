
import React, { useState } from "react";
import { Form, Button, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { startSessionTimer } from "../../api/axiosConfig";
import api from "../../api/axiosConfig";
function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/api/auth/login", {
        username,
        password,
      });

     console.log("Login response:", response.data);
//console.log("Token received:", !!response.data?.token);

if (!response.data?.token) {
  throw new Error("Login response does not contain an authentication token.");
}

const loginData = {
  ...response.data,
  loginTime: Date.now(),
};

sessionStorage.setItem(
  "userData",
  JSON.stringify(loginData)
);
startSessionTimer();
//console.log("Session saved:", !!sessionStorage.getItem("userData"));

window.dispatchEvent(new Event("authChanged"));
      setUsername("");
      setPassword("");

      // Navigate to Home after successful login
      navigate("/", { replace: true });

    } catch (error) {
  //    console.error("Login error:", error.response?.data || error.message);

      setError(
        error.response?.data?.message || "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h2>Login</h2>

      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={handleSubmit}>
        <Form.Group controlId="formBasicUsername" className="mb-3">
          <Form.Label>Username</Form.Label>
          <Form.Control
            type="text"
            placeholder="Enter username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group controlId="formBasicPassword" className="mb-3">
          <Form.Label>Password</Form.Label>
          <Form.Control
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Form.Group>

        <Button variant="primary" type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </Button>
      </Form>
    </div>
  );
}

export default LoginScreen;
