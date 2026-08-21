import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Register.css";

// =========================================================
// API CONFIGURATION
// =========================================================
//
// Browser
//    ↓
// localhost:8081
//    ↓
// Docker
//    ↓
// Spring Boot container :8080
//
// =========================================================

const API_BASE_URL = "http://localhost:8081";

// =========================================================
// REGISTER COMPONENT
// =========================================================

function Register() {
  const navigate = useNavigate();

  // =========================================================
  // STATES
  // =========================================================

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =========================================================
  // CLEAR MESSAGES
  // =========================================================

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  // =========================================================
  // GET BACKEND ERROR MESSAGE
  // =========================================================

  const getErrorMessage = (err) => {
    // =======================================================
    // SERVER RESPONDED
    // =======================================================

    if (err.response) {
      const status = err.response.status;
      const data = err.response.data;

      console.error("Backend status:", status);
      console.error("Backend response:", data);

      // -----------------------------------------------------
      // JSON RESPONSE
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
      // STRING RESPONSE
      // -----------------------------------------------------

      if (typeof data === "string" && data.trim()) {
        return data;
      }

      // -----------------------------------------------------
      // STATUS-SPECIFIC MESSAGES
      // -----------------------------------------------------

      switch (status) {
        case 400:
          return "Invalid registration details.";

        case 409:
          return "An account with this email already exists.";

        case 404:
          return "Registration endpoint was not found.";

        case 500:
          return "Server error. Please try again later.";

        default:
          return "Registration failed. Please try again.";
      }
    }

    // =======================================================
    // NETWORK ERROR
    // =======================================================

    if (err.request) {
      return (
        "Unable to connect to the backend server. " +
        "Please make sure Docker and the Spring Boot backend are running on port 8081."
      );
    }

    // =======================================================
    // OTHER ERROR
    // =======================================================

    return "Something went wrong. Please try again.";
  };

  // =========================================================
  // REGISTER USER
  // =========================================================

  const handleRegister = async (event) => {
    event.preventDefault();

    clearMessages();

    // =======================================================
    // VALIDATE NAME
    // =======================================================

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Please enter your name.");
      return;
    }

    if (trimmedName.length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    // =======================================================
    // VALIDATE EMAIL
    // =======================================================

    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail) {
      setError("Please enter your email.");
      return;
    }

    // Correct email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    // =======================================================
    // VALIDATE PHONE
    // =======================================================

    const trimmedPhone = phone.trim();

    if (!trimmedPhone) {
      setError("Please enter your phone number.");
      return;
    }

    if (!/^[0-9]{10}$/.test(trimmedPhone)) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }

    // =======================================================
    // VALIDATE PASSWORD
    // =======================================================

    const trimmedPassword = password.trim();

    if (!trimmedPassword) {
      setError("Please enter a password.");
      return;
    }

    if (trimmedPassword.length < 4) {
      setError("Password must contain at least 4 characters.");
      return;
    }

    // =======================================================
    // VALIDATE CONFIRM PASSWORD
    // =======================================================

    if (!confirmPassword) {
      setError("Please confirm your password.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // =======================================================
    // USER DATA
    // =======================================================
    //
    // IMPORTANT:
    // Do NOT send role from frontend.
    //
    // Backend should assign:
    //
    // role = USER
    //
    // =======================================================

    const userData = {
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      password: trimmedPassword,
    };

    // =======================================================
    // CREATE USER
    // =======================================================

    try {
      setLoading(true);

      console.log("========================================");
      console.log("USER REGISTRATION");
      console.log(
        "Registration URL:",
        `${API_BASE_URL}/users`
      );
      console.log("User data:", {
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
      });
      console.log("========================================");

      // =====================================================
      // POST REQUEST
      // =====================================================

      const response = await axios.post(
        `${API_BASE_URL}/users`,
        userData,
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 10000,
        }
      );

      // =====================================================
      // SUCCESS RESPONSE
      // =====================================================

      console.log(
        "User registered successfully:",
        response.data
      );

      // =====================================================
      // SUCCESS MESSAGE
      // =====================================================

      setSuccess(
        "Account created successfully! Redirecting to login..."
      );

      // =====================================================
      // CLEAR FORM
      // =====================================================

      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setConfirmPassword("");

      // =====================================================
      // REDIRECT TO LOGIN
      // =====================================================

      setTimeout(() => {
        navigate("/login", {
          replace: true,
        });
      }, 1500);

    } catch (err) {
      console.error("========================================");
      console.error("REGISTRATION ERROR:");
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
    <div className="register-page">

      {/* =====================================================
          REGISTER CARD
      ===================================================== */}

      <div className="register-card">

        {/* ===================================================
            HEADER
        =================================================== */}

        <div className="register-header">

          <div
            className="register-icon"
            aria-hidden="true"
          >
            🎟️
          </div>

          <h1>
            Create Account
          </h1>

          <p>
            Register for your TicketBook account
          </p>

        </div>

        {/* ===================================================
            ERROR MESSAGE
        =================================================== */}

        {error && (
          <div
            className="register-error"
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
            SUCCESS MESSAGE
        =================================================== */}

        {success && (
          <div
            className="register-success"
            role="status"
          >
            <span aria-hidden="true">
              ✓
            </span>

            <span>
              {success}
            </span>
          </div>
        )}

        {/* ===================================================
            REGISTER FORM
        =================================================== */}

        <form
          className="register-form"
          onSubmit={handleRegister}
        >

          {/* =================================================
              NAME
          ================================================= */}

          <div className="form-group">

            <label htmlFor="name">
              Full Name
            </label>

            <div className="input-wrapper">

              <span
                className="input-icon"
                aria-hidden="true"
              >
                👤
              </span>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  clearMessages();
                }}
                disabled={loading}
                autoComplete="name"
                maxLength={100}
                required
              />

            </div>

          </div>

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
                  clearMessages();
                }}
                disabled={loading}
                autoComplete="email"
                maxLength={150}
                required
              />

            </div>

          </div>

          {/* =================================================
              PHONE
          ================================================= */}

          <div className="form-group">

            <label htmlFor="phone">
              Phone Number
            </label>

            <div className="input-wrapper">

              <span
                className="input-icon"
                aria-hidden="true"
              >
                📱
              </span>

              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                placeholder="Enter 10 digit phone number"
                value={phone}
                onChange={(event) => {
                  const value =
                    event.target.value.replace(/\D/g, "");

                  if (value.length <= 10) {
                    setPhone(value);
                    clearMessages();
                  }
                }}
                disabled={loading}
                maxLength={10}
                autoComplete="tel"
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
                placeholder="Enter password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearMessages();
                }}
                disabled={loading}
                autoComplete="new-password"
                required
              />

            </div>

          </div>

          {/* =================================================
              CONFIRM PASSWORD
          ================================================= */}

          <div className="form-group">

            <label htmlFor="confirmPassword">
              Confirm Password
            </label>

            <div className="input-wrapper">

              <span
                className="input-icon"
                aria-hidden="true"
              >
                🔐
              </span>

              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  clearMessages();
                }}
                disabled={loading}
                autoComplete="new-password"
                required
              />

            </div>

          </div>

          {/* =================================================
              REGISTER BUTTON
          ================================================= */}

          <button
            type="submit"
            className="register-button"
            disabled={loading}
          >

            {loading ? (
              <>
                <span
                  className="login-spinner"
                  aria-hidden="true"
                />

                Creating Account...
              </>
            ) : (
              <>
                Create Account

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
            LOGIN LINK
        =================================================== */}

        <div className="register-login">

          <p>
            Already have an account?
          </p>

          <button
            type="button"
            className="register-link"
            onClick={() => navigate("/login")}
            disabled={loading}
          >
            Login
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

export default Register;