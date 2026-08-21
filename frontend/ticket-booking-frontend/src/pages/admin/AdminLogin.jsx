import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../../styles/AdminLogin.css";

// =========================================================
// API CONFIGURATION
// =========================================================

const API_BASE_URL = "http://localhost:8080";

// =========================================================
// ADMIN LOGIN
// =========================================================

function AdminLogin() {
  const navigate = useNavigate();

  // =========================================================
  // STATE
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
    // EMAIL VALIDATION
    // =======================================================

    if (!cleanEmail) {
      setError("Please enter your admin email.");
      return;
    }

    // =======================================================
    // PASSWORD VALIDATION
    // =======================================================

    if (!cleanPassword) {
      setError("Please enter your admin password.");
      return;
    }

    try {
      setLoading(true);

      // =====================================================
      // ADMIN LOGIN API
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
        }
      );

      // =====================================================
      // BACKEND RESPONSE
      // =====================================================

      const admin = response.data;

      console.log(
        "========================================"
      );

      console.log(
        "ADMIN LOGIN RESPONSE:"
      );

      console.log(admin);

      console.log(
        "========================================"
      );

      // =====================================================
      // VALIDATE RESPONSE
      // =====================================================

      if (!admin) {
        setError(
          "No admin information was received from the server."
        );

        return;
      }

      // =====================================================
      // FIND ADMIN ID
      // =====================================================
      //
      // Supports different possible backend responses:
      //
      // {
      //   id: 1
      // }
      //
      // OR
      //
      // {
      //   adminId: 1
      // }
      //
      // OR
      //
      // {
      //   userId: 1
      // }
      //
      // =====================================================

      const adminId =
        admin.id ??
        admin.adminId ??
        admin.userId ??
        admin.ID ??
        null;

      console.log(
        "Detected Admin ID:",
        adminId
      );

      // =====================================================
      // ADMIN ID VALIDATION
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

      console.log(
        "Detected Admin Role:",
        role
      );

      // =====================================================
      // ROLE VALIDATION
      // =====================================================

      if (role !== "ADMIN") {
        setError(
          "Access denied. This account is not an administrator."
        );

        return;
      }

      // =====================================================
      // CLEAR OLD USER SESSION
      // =====================================================

      localStorage.removeItem(
        "loggedInUser"
      );

      // =====================================================
      // CLEAR OLD ADMIN SESSION
      // =====================================================

      clearAdminSession();

      // =====================================================
      // CREATE ADMIN SESSION
      // =====================================================

      const adminSession = {
        ...admin,

        // Standard ID
        id: adminId,

        // Admin ID
        adminId: adminId,

        // Standard role
        role: "ADMIN",

        // Make sure email exists
        email:
          admin.email ||
          cleanEmail,
      };

      console.log(
        "========================================"
      );

      console.log(
        "ADMIN SESSION TO SAVE:"
      );

      console.log(adminSession);

      console.log(
        "========================================"
      );

      // =====================================================
      // SAVE COMPLETE ADMIN SESSION
      // =====================================================

      localStorage.setItem(
        "loggedInAdmin",
        JSON.stringify(adminSession)
      );

      // =====================================================
      // SAVE ADMIN ID SEPARATELY
      // =====================================================

      localStorage.setItem(
        "adminId",
        String(adminId)
      );

      // =====================================================
      // VERIFY LOCAL STORAGE
      // =====================================================

      const savedAdmin =
        localStorage.getItem(
          "loggedInAdmin"
        );

      const savedAdminId =
        localStorage.getItem(
          "adminId"
        );

      console.log(
        "========================================"
      );

      console.log(
        "SAVED ADMIN:"
      );

      console.log(savedAdmin);

      console.log(
        "SAVED ADMIN ID:"
      );

      console.log(savedAdminId);

      console.log(
        "========================================"
      );

      // =====================================================
      // NOTIFY APP
      // =====================================================

      window.dispatchEvent(
        new Event("adminAuthChange")
      );

      // =====================================================
      // GO TO ADMIN DASHBOARD
      // =====================================================

      navigate("/admin", {
        replace: true,
      });

    } catch (error) {
      console.error(
        "========================================"
      );

      console.error(
        "ADMIN LOGIN ERROR:"
      );

      console.error(error);

      console.error(
        "========================================"
      );

      // =====================================================
      // DEFAULT ERROR
      // =====================================================

      let errorMessage =
        "Admin login failed. Please try again.";

      // =====================================================
      // BACKEND RESPONSE ERROR
      // =====================================================

      if (error.response) {
        const status =
          error.response.status;

        const data =
          error.response.data;

        console.error(
          "Backend status:",
          status
        );

        console.error(
          "Backend response:",
          data
        );

        // ---------------------------------------------------
        // STRING RESPONSE
        // ---------------------------------------------------

        if (typeof data === "string") {
          errorMessage = data;
        }

        // ---------------------------------------------------
        // OBJECT RESPONSE
        // ---------------------------------------------------

        else if (
          data &&
          typeof data === "object"
        ) {
          if (data.message) {
            errorMessage = data.message;
          }

          else if (data.error) {
            errorMessage = data.error;
          }

          else if (data.details) {
            errorMessage = data.details;
          }
        }

        // ===================================================
        // HTTP STATUS
        // ===================================================

        if (status === 400) {
          errorMessage =
            "Invalid login request. Please check your details.";
        }

        else if (status === 401) {
          errorMessage =
            "Invalid admin email or password.";
        }

        else if (status === 403) {
          errorMessage =
            "Access denied. Admin privileges are required.";
        }

        else if (status === 404) {
          errorMessage =
            "Admin login endpoint was not found.";
        }

        else if (status === 409) {
          errorMessage =
            "Admin account conflict. Please contact the administrator.";
        }

        else if (status >= 500) {
          errorMessage =
            "Server error. Please check your Spring Boot backend.";
        }
      }

      // =====================================================
      // REQUEST SENT BUT NO RESPONSE
      // =====================================================

      else if (error.request) {
        errorMessage =
          "Unable to connect to the backend. Please make sure Spring Boot is running on port 8080.";
      }

      // =====================================================
      // OTHER ERROR
      // =====================================================

      else {
        errorMessage =
          "Something went wrong. Please try again.";
      }

      setError(errorMessage);

    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <div className="admin-login-page">

      {/* =====================================================
          LOGIN CARD
      ===================================================== */}

      <div className="admin-login-card">

        {/* ===================================================
            HEADER
        =================================================== */}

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

        {/* ===================================================
            ERROR MESSAGE
        =================================================== */}

        {error && (
          <div
            className="admin-login-error"
            role="alert"
          >

            <span
              aria-hidden="true"
            >
              ⚠️
            </span>

            <span>
              {error}
            </span>

          </div>
        )}

        {/* ===================================================
            LOGIN FORM
        =================================================== */}

        <form
          className="admin-login-form"
          onSubmit={handleAdminLogin}
        >

          {/* =================================================
              EMAIL
          ================================================= */}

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
                  setEmail(
                    event.target.value
                  );

                  setError("");
                }}
                disabled={loading}
                autoComplete="email"
                required
              />

            </div>

          </div>

          {/* =================================================
              PASSWORD
          ================================================= */}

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
                  setPassword(
                    event.target.value
                  );

                  setError("");
                }}
                disabled={loading}
                autoComplete="current-password"
                required
              />

            </div>

          </div>

          {/* =================================================
              LOGIN BUTTON
          ================================================= */}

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

        {/* ===================================================
            BACK TO USER LOGIN
        =================================================== */}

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