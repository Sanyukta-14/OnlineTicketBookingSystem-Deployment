import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Login.css";

// =========================================================
// API CONFIGURATION
// =========================================================
//
// Docker backend is exposed on port 8081.
//
// Frontend
//     ↓
// http://localhost:8081
//
// Backend container
//     ↓
// port 8080
//
// Therefore React must call localhost:8081.
//
// =========================================================

const API_BASE_URL = "http://localhost:8081";

// =========================================================
// LOGIN
// =========================================================

function Login() {
  const navigate = useNavigate();

  // =========================================================
  // STATES
  // =========================================================

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =========================================================
  // HANDLE LOGIN
  // =========================================================

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");

    // =======================================================
    // CLEAN INPUT
    // =======================================================

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();

    // =======================================================
    // VALIDATE EMAIL
    // =======================================================

    if (!trimmedEmail) {
      setError("Please enter your email.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    // =======================================================
    // VALIDATE PASSWORD
    // =======================================================

    if (!trimmedPassword) {
      setError("Please enter your password.");
      return;
    }

    // =======================================================
    // LOGIN REQUEST
    // =======================================================

    try {
      setLoading(true);

      console.log("========================================");
      console.log("USER LOGIN");
      console.log("Login URL:", `${API_BASE_URL}/users/login`);
      console.log("Email:", trimmedEmail);
      console.log("========================================");

      const response = await axios.post(
        `${API_BASE_URL}/users/login`,
        {
          email: trimmedEmail,
          password: trimmedPassword,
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

      const user = response.data;

      console.log("========================================");
      console.log("LOGIN SUCCESSFUL");
      console.log("User:", user);
      console.log("========================================");

      // =====================================================
      // VALIDATE RESPONSE
      // =====================================================

      if (!user || !user.id) {
        setError(
          "Invalid response received from the server."
        );

        return;
      }

      // =====================================================
      // CHECK ADMIN ROLE
      // =====================================================

      const userRole =
        typeof user.role === "string"
          ? user.role.trim().toUpperCase()
          : "";

      if (userRole === "ADMIN") {
        setError(
          "Administrator account detected. Please use the Admin Login."
        );

        return;
      }

      // =====================================================
      // CREATE USER SESSION
      // =====================================================

      const userSession = {
        ...user,
        id: user.id,
        role: userRole || "USER",
        email: user.email || trimmedEmail,
      };

      console.log("========================================");
      console.log("USER SESSION");
      console.log(userSession);
      console.log("========================================");

      // =====================================================
      // SAVE USER
      // =====================================================

      localStorage.setItem(
        "loggedInUser",
        JSON.stringify(userSession)
      );

      // =====================================================
      // REMOVE OLD ADMIN SESSION
      // =====================================================

      localStorage.removeItem("loggedInAdmin");
      localStorage.removeItem("adminId");

      // =====================================================
      // VERIFY USER SESSION
      // =====================================================

      const savedUser =
        localStorage.getItem("loggedInUser");

      console.log("========================================");
      console.log("SAVED USER");
      console.log(savedUser);
      console.log("========================================");

      // =====================================================
      // NOTIFY APPLICATION
      // =====================================================

      window.dispatchEvent(
        new Event("authChange")
      );

      // =====================================================
      // REDIRECT
      // =====================================================

      navigate("/", {
        replace: true,
      });

    } catch (err) {
      console.error("========================================");
      console.error("USER LOGIN ERROR:");
      console.error(err);
      console.error("========================================");

      let errorMessage =
        "Login failed. Please try again.";

      // =====================================================
      // BACKEND RESPONSE ERROR
      // =====================================================

      if (err.response) {
        const status = err.response.status;
        const data = err.response.data;

        console.error("Backend status:", status);
        console.error("Backend response:", data);

        // ---------------------------------------------------
        // JSON RESPONSE
        // ---------------------------------------------------

        if (
          data &&
          typeof data === "object"
        ) {
          if (data.message) {
            errorMessage = data.message;
          } else if (data.error) {
            errorMessage = data.error;
          } else if (data.details) {
            errorMessage = data.details;
          }
        }

        // ---------------------------------------------------
        // STRING RESPONSE
        // ---------------------------------------------------

        else if (
          typeof data === "string" &&
          data.trim()
        ) {
          errorMessage = data;
        }

        // ---------------------------------------------------
        // STATUS 400
        // ---------------------------------------------------

        if (status === 400) {
          errorMessage =
            "Invalid login details.";
        }

        // ---------------------------------------------------
        // STATUS 401
        // ---------------------------------------------------

        else if (status === 401) {
          errorMessage =
            "Invalid email or password.";
        }

        // ---------------------------------------------------
        // STATUS 403
        // ---------------------------------------------------

        else if (status === 403) {
          errorMessage =
            "Access denied.";
        }

        // ---------------------------------------------------
        // STATUS 404
        // ---------------------------------------------------

        else if (status === 404) {
          errorMessage =
            "User login endpoint was not found.";
        }

        // ---------------------------------------------------
        // STATUS 500
        // ---------------------------------------------------

        else if (status >= 500) {
          errorMessage =
            "Server error. Please check your Spring Boot backend.";
        }
      }

      // =====================================================
      // NETWORK ERROR
      // =====================================================

      else if (err.request) {
        errorMessage =
          "Unable to connect to the backend server. Please make sure Docker and the Spring Boot backend are running on port 8081.";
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
    <div className="login-page">

      {/* =====================================================
          LOGIN CARD
      ===================================================== */}

      <div className="login-card">

        {/* ===================================================
            HEADER
        =================================================== */}

        <div className="login-header">

          <div className="login-icon">
            🎟️
          </div>

          <h1>
            Welcome Back
          </h1>

          <p>
            Login to your TicketBook account
          </p>

        </div>

        {/* ===================================================
            ERROR MESSAGE
        =================================================== */}

        {error && (
          <div
            className="login-error"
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

        {/* ===================================================
            LOGIN FORM
        =================================================== */}

        <form
          className="login-form"
          onSubmit={handleLogin}
        >

          {/* =================================================
              EMAIL
          ================================================= */}

          <div className="form-group">

            <label htmlFor="email">
              Email Address
            </label>

            <div className="input-wrapper">

              <span
                className="input-icon"
                aria-hidden="true"
              >
                ✉️
              </span>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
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

            <label htmlFor="password">
              Password
            </label>

            <div className="input-wrapper">

              <span
                className="input-icon"
                aria-hidden="true"
              >
                🔒
              </span>

              <input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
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
            className="login-button"
            disabled={loading}
          >

            {loading ? (
              <>
                <span
                  className="login-spinner"
                  aria-hidden="true"
                />

                Logging in...
              </>
            ) : (
              <>
                Login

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
            DIVIDER
        =================================================== */}

        <div className="login-divider">
          <span>
            OR
          </span>
        </div>

        {/* ===================================================
            REGISTER
        =================================================== */}

        <div className="login-register">

          <p>
            Don't have an account?
          </p>

          <button
            type="button"
            className="register-link"
            onClick={() => navigate("/register")}
            disabled={loading}
          >
            Create Account
          </button>

        </div>

        {/* ===================================================
            ADMIN LOGIN
        =================================================== */}

        <div className="admin-login-link">

          <p>
            Are you an administrator?
          </p>

          <button
            type="button"
            className="admin-link"
            onClick={() => navigate("/admin/login")}
            disabled={loading}
          >
            Admin Login
          </button>

        </div>

        {/* ===================================================
            BACK TO HOME
        =================================================== */}

        <button
          type="button"
          className="back-home-button"
          onClick={() => navigate("/")}
          disabled={loading}
        >
          ← Back to Home
        </button>

      </div>

    </div>
  );
}

export default Login;
