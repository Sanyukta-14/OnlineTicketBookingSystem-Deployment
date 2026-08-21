import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../../styles/AdminLogin.css";

// =========================================================
// API CONFIGURATION
// =========================================================
//
// Browser
//    ↓
// localhost:8081
//    ↓
// Docker port mapping
//    ↓
// Spring Boot container :8080
//
// =========================================================

const API_BASE_URL = "http://localhost:8081";

// =========================================================
// ADMIN LOGIN
// =========================================================

function AdminLogin() {
  const navigate = useNavigate();

  // =========================================================
  // STATES
  // =========================================================

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =========================================================
  // CLEAR ADMIN SESSION
  // =========================================================

  const clearAdminSession = () => {
    localStorage.removeItem("loggedInAdmin");
    localStorage.removeItem("adminId");
  };

  // =========================================================
  // GET ERROR MESSAGE
  // =========================================================

  const getErrorMessage = (err) => {
    console.error("Admin login error:", err);

    // =======================================================
    // BACKEND RESPONSE RECEIVED
    // =======================================================

    if (err.response) {
      const status = err.response.status;
      const data = err.response.data;

      console.error("Backend status:", status);
      console.error("Backend response:", data);

      // -----------------------------------------------------
      // BACKEND RETURNS OBJECT
      // -----------------------------------------------------

      if (data && typeof data === "object") {
        if (data.message) {
          return data.message;
        }

        if (data.error) {
          return data.error;
        }

        if (data.details) {
          return data.details;
        }
      }

      // -----------------------------------------------------
      // BACKEND RETURNS STRING
      // -----------------------------------------------------

      if (typeof data === "string" && data.trim()) {
        return data;
      }

      // -----------------------------------------------------
      // STATUS-SPECIFIC ERRORS
      // -----------------------------------------------------

      switch (status) {
        case 400:
          return "Invalid admin login request.";

        case 401:
          return "Invalid admin email or password.";

        case 403:
          return "Access denied. Admin privileges are required.";

        case 404:
          return "Admin login endpoint was not found.";

        case 409:
          return "Admin account conflict.";

        case 500:
          return "Server error. Please try again later.";

        default:
          return `Admin login failed. Server returned status ${status}.`;
      }
    }

    // =======================================================
    // REQUEST SENT BUT NO RESPONSE
    // =======================================================

    if (err.request) {
      return (
        "Unable to connect to the backend server. " +
        "Please make sure Docker and Spring Boot are running " +
        "and the backend is exposed on port 8081."
      );
    }

    // =======================================================
    // OTHER ERROR
    // =======================================================

    return "Something went wrong. Please try again.";
  };

  // =========================================================
  // HANDLE ADMIN LOGIN
  // =========================================================

  const handleAdminLogin = async (event) => {
    event.preventDefault();

    setError("");

    // =======================================================
    // CLEAN INPUT
    // =======================================================

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    // =======================================================
    // VALIDATE EMAIL
    // =======================================================

    if (!cleanEmail) {
      setError("Please enter your admin email.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      setError("Please enter a valid admin email address.");
      return;
    }

    // =======================================================
    // VALIDATE PASSWORD
    // =======================================================

    if (!cleanPassword) {
      setError("Please enter your admin password.");
      return;
    }

    // =======================================================
    // LOGIN REQUEST
    // =======================================================

    try {
      setLoading(true);

      console.log("========================================");
      console.log("ADMIN LOGIN REQUEST");
      console.log(
        "URL:",
        `${API_BASE_URL}/admin/login`
      );
      console.log("Email:", cleanEmail);
      console.log("========================================");

      // =====================================================
      // CALL ADMIN LOGIN API
      // =====================================================

      const response = await axios.post(
        `${API_BASE_URL}/admin/login`,
        {
          email: cleanEmail,
          password: cleanPassword,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 10000,
        }
      );

      // =====================================================
      // BACKEND RESPONSE
      // =====================================================

      const admin = response.data;

      console.log("========================================");
      console.log("ADMIN LOGIN RESPONSE");
      console.log(admin);
      console.log("========================================");

      // =====================================================
      // VALIDATE RESPONSE
      // =====================================================

      if (!admin || typeof admin !== "object") {
        setError(
          "Invalid admin information received from the server."
        );
        return;
      }

      // =====================================================
      // FIND ADMIN ID
      // =====================================================

      const adminId =
        admin.id ??
        admin.adminId ??
        admin.userId ??
        admin.ID ??
        null;

      console.log("Detected Admin ID:", adminId);

      // =====================================================
      // VALIDATE ADMIN ID
      // =====================================================

      if (
        adminId === null ||
        adminId === undefined ||
        adminId === ""
      ) {
        console.error(
          "Admin ID missing from backend response:",
          admin
        );

        setError(
          "Admin ID is missing from the server response."
        );

        return;
      }

      // =====================================================
      // CHECK ADMIN ROLE
      // =====================================================

      const role =
        typeof admin.role === "string"
          ? admin.role.trim().toUpperCase()
          : "";

      console.log("Detected Admin Role:", role);

      // =====================================================
      // VALIDATE ADMIN ROLE
      // =====================================================

      if (role !== "ADMIN") {
        setError(
          "Access denied. This account is not an administrator."
        );

        return;
      }

      // =====================================================
      // REMOVE OLD USER SESSION
      // =====================================================

      localStorage.removeItem("loggedInUser");

      // =====================================================
      // REMOVE OLD ADMIN SESSION
      // =====================================================

      clearAdminSession();

      // =====================================================
      // CREATE ADMIN SESSION
      // =====================================================

      const adminSession = {
        ...admin,

        id: adminId,

        adminId: adminId,

        role: "ADMIN",

        email: admin.email || cleanEmail,
      };

      console.log("========================================");
      console.log("ADMIN SESSION");
      console.log(adminSession);
      console.log("========================================");

      // =====================================================
      // SAVE ADMIN SESSION
      // =====================================================

      localStorage.setItem(
        "loggedInAdmin",
        JSON.stringify(adminSession)
      );

      // =====================================================
      // SAVE ADMIN ID
      // =====================================================

      localStorage.setItem(
        "adminId",
        String(adminId)
      );

      // =====================================================
      // VERIFY SESSION
      // =====================================================

      const savedAdmin =
        localStorage.getItem("loggedInAdmin");

      const savedAdminId =
        localStorage.getItem("adminId");

      console.log("========================================");
      console.log("ADMIN LOGIN SUCCESSFUL");
      console.log("Saved Admin:", savedAdmin);
      console.log("Saved Admin ID:", savedAdminId);
      console.log("========================================");

      // =====================================================
      // NOTIFY APPLICATION
      // =====================================================

      window.dispatchEvent(
        new Event("adminAuthChange")
      );

      // =====================================================
      // NAVIGATE TO ADMIN DASHBOARD
      // =====================================================

      navigate("/admin", {
        replace: true,
      });

    } catch (err) {
      console.error("========================================");
      console.error("ADMIN LOGIN ERROR");
      console.error(err);
      console.error("========================================");

      setError(getErrorMessage(err));

    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <div className="admin-login-page">

      {/* ===================================================
          LOGIN CARD
      =================================================== */}

      <div className="admin-login-card">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="admin-login-header">

          <div
            className="admin-login-icon"
            aria-hidden="true"
          >
            🛡️
          </div>

          <h1>
            Admin Login
          </h1>

          <p>
            Sign in to access the TicketBook Admin Panel
          </p>

        </div>

        {/* =================================================
            ERROR MESSAGE
        ================================================= */}

        {error && (
          <div
            className="admin-login-error"
            role="alert"
          >
            <span aria-hidden="true">
              ⚠️
            </span>

            <span>
              {error}
            </span>
          </div>
        )}

        {/* =================================================
            LOGIN FORM
        ================================================= */}

        <form
          className="admin-login-form"
          onSubmit={handleAdminLogin}
        >

          {/* ===============================================
              EMAIL
          =============================================== */}

          <div className="form-group">

            <label htmlFor="admin-email">
              Admin Email
            </label>

            <div className="input-wrapper">

              <span
                className="input-icon"
                aria-hidden="true"
              >
                ✉️
              </span>

              <input
                id="admin-email"
                name="email"
                type="email"
                placeholder="Enter admin email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
                disabled={loading}
                autoComplete="email"
                maxLength={150}
                required
              />

            </div>

          </div>

          {/* ===============================================
              PASSWORD
          =============================================== */}

          <div className="form-group">

            <label htmlFor="admin-password">
              Admin Password
            </label>

            <div className="input-wrapper">

              <span
                className="input-icon"
                aria-hidden="true"
              >
                🔒
              </span>

              <input
                id="admin-password"
                name="password"
                type="password"
                placeholder="Enter admin password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                disabled={loading}
                autoComplete="current-password"
                maxLength={100}
                required
              />

            </div>

          </div>

          {/* ===============================================
              LOGIN BUTTON
          =============================================== */}

          <button
            type="submit"
            className="admin-login-button"
            disabled={loading}
          >

            {loading ? (
              <>
                <span
                  className="admin-login-spinner"
                  aria-hidden="true"
                />

                Signing in...
              </>
            ) : (
              <>
                Admin Login

                <span
                  className="button-arrow"
                  aria-hidden="true"
                >
                  →
                </span>
              </>
            )}

          </button>

        </form>

        {/* =================================================
            BACK TO USER LOGIN
        ================================================= */}

        <button
          type="button"
          className="admin-back-button"
          onClick={() => {
            if (!loading) {
              navigate("/login");
            }
          }}
          disabled={loading}
        >
          ← Back to User Login
        </button>

      </div>

    </div>
  );
}

export default AdminLogin;