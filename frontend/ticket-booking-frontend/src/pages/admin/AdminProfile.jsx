import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

import "../../styles/AdminProfile.css";

/* =========================================================
   API CONFIGURATION
   =========================================================

   Docker configuration:

   Browser
      ↓
   localhost:8081
      ↓
   Docker backend
      ↓
   Spring Boot :8080

   IMPORTANT:
   React/browser MUST use 8081.
   Do NOT use localhost:8080 here.
   ========================================================= */

const API_BASE_URL = "http://localhost:8081";

const ADMIN_STORAGE_KEY = "loggedInAdmin";

/* =========================================================
   ADMIN PROFILE
   ========================================================= */

function AdminProfile() {
  const { userId: routeUserId } = useParams();
  const navigate = useNavigate();

  /* =======================================================
     STATE
     ======================================================= */

  const [admin, setAdmin] = useState(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [editing, setEditing] = useState(false);

  const [name, setName] = useState("");

  const [email, setEmail] = useState("");

  const [phone, setPhone] = useState("");

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  /* =======================================================
     GET ADMIN SESSION
     ======================================================= */

  const getAdminSession = () => {
    const savedAdmin = localStorage.getItem(
      ADMIN_STORAGE_KEY
    );

    if (!savedAdmin) {
      return null;
    }

    try {
      const parsedAdmin = JSON.parse(savedAdmin);

      if (!parsedAdmin || !parsedAdmin.id) {
        localStorage.removeItem(ADMIN_STORAGE_KEY);
        return null;
      }

      const role =
        parsedAdmin.role ||
        parsedAdmin.userRole ||
        "";

      const normalizedRole = String(role)
        .trim()
        .toUpperCase();

      if (normalizedRole !== "ADMIN") {
        localStorage.removeItem(ADMIN_STORAGE_KEY);
        return null;
      }

      return {
        ...parsedAdmin,
        role: "ADMIN",
      };
    } catch (storageError) {
      console.error(
        "Invalid admin session:",
        storageError
      );

      localStorage.removeItem(ADMIN_STORAGE_KEY);

      return null;
    }
  };

  /* =======================================================
     GET ERROR MESSAGE
     ======================================================= */

  const getErrorMessage = (requestError, fallback) => {
    if (requestError?.response) {
      const status = requestError.response.status;

      const data = requestError.response.data;

      console.error("Backend status:", status);

      console.error("Backend response:", data);

      if (
        typeof data === "string" &&
        data.trim()
      ) {
        return data;
      }

      if (
        data &&
        typeof data === "object"
      ) {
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

      switch (status) {
        case 400:
          return "Invalid admin profile information.";

        case 401:
          return "Admin authentication is required.";

        case 403:
          return "Access denied. Administrator permission is required.";

        case 404:
          return "Admin profile was not found.";

        case 409:
          return "This email address is already being used.";

        case 500:
          return "Server error. Please check the Spring Boot backend.";

        default:
          return fallback;
      }
    }

    if (requestError?.request) {
      return (
        "Unable to connect to the Spring Boot backend. " +
        "Please make sure Docker and the backend are running on port 8081."
      );
    }

    return fallback;
  };

  /* =======================================================
     LOAD ADMIN PROFILE
     ======================================================= */

  useEffect(() => {
    let mounted = true;

    const controller = new AbortController();

    const loadAdminProfile = async () => {
      try {
        setLoading(true);
        setError("");
        setMessage("");

        /* ===============================================
           GET ADMIN SESSION
           =============================================== */

        const loggedInAdmin = getAdminSession();

        if (!loggedInAdmin) {
          if (!mounted) {
            return;
          }

          setAdmin(null);

          setError(
            "Admin session is missing. Please login again."
          );

          setLoading(false);

          return;
        }

        /* ===============================================
           DETERMINE ADMIN ID
           =============================================== */

        const adminId =
          routeUserId ||
          loggedInAdmin.id ||
          loggedInAdmin.adminId;

        if (!adminId) {
          if (!mounted) {
            return;
          }

          setAdmin(null);

          setError(
            "Admin ID is missing from the current session."
          );

          setLoading(false);

          return;
        }

        console.log(
          "========================================"
        );

        console.log(
          "LOADING ADMIN PROFILE"
        );

        console.log(
          "Admin ID:",
          adminId
        );

        console.log(
          "API:",
          `${API_BASE_URL}/users/${adminId}`
        );

        console.log(
          "========================================"
        );

        /* ===============================================
           GET ADMIN FROM BACKEND
           =============================================== */

        const response = await axios.get(
          `${API_BASE_URL}/users/${adminId}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
            timeout: 10000,
            signal: controller.signal,
          }
        );

        if (!mounted) {
          return;
        }

        /* ===============================================
           RESPONSE VALIDATION
           =============================================== */

        if (!response.data) {
          setAdmin(null);

          setError(
            "Admin profile was not found."
          );

          return;
        }

        const user = response.data;

        console.log(
          "Admin profile response:",
          user
        );

        /* ===============================================
           CHECK ADMIN ROLE
           =============================================== */

        const role =
          user.role ||
          user.userRole ||
          "";

        const normalizedRole = String(role)
          .trim()
          .toUpperCase();

        if (normalizedRole !== "ADMIN") {
          setAdmin(null);

          setError(
            "Access denied. This account is not an administrator."
          );

          return;
        }

        /* ===============================================
           NORMALIZE ADMIN
           =============================================== */

        const normalizedAdmin = {
          ...user,

          id:
            user.id ??
            user.userId ??
            adminId,

          adminId:
            user.adminId ??
            user.id ??
            adminId,

          role: "ADMIN",
        };

        /* ===============================================
           UPDATE STATE
           =============================================== */

        setAdmin(normalizedAdmin);

        setName(
          normalizedAdmin.name || ""
        );

        setEmail(
          normalizedAdmin.email || ""
        );

        setPhone(
          normalizedAdmin.phone || ""
        );

        /* ===============================================
           UPDATE LOCAL STORAGE
           =============================================== */

        localStorage.setItem(
          ADMIN_STORAGE_KEY,
          JSON.stringify(normalizedAdmin)
        );

        localStorage.setItem(
          "adminId",
          String(normalizedAdmin.id)
        );

        /* ===============================================
           NOTIFY APPLICATION
           =============================================== */

        window.dispatchEvent(
          new Event("adminAuthChange")
        );

        console.log(
          "Admin profile loaded successfully."
        );
      } catch (requestError) {
        if (
          requestError?.name ===
          "CanceledError"
        ) {
          return;
        }

        if (
          requestError?.code ===
          "ERR_CANCELED"
        ) {
          return;
        }

        console.error(
          "========================================"
        );

        console.error(
          "ERROR LOADING ADMIN PROFILE:"
        );

        console.error(
          requestError
        );

        console.error(
          "========================================"
        );

        if (!mounted) {
          return;
        }

        setAdmin(null);

        setError(
          getErrorMessage(
            requestError,
            "Unable to load admin profile."
          )
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadAdminProfile();

    return () => {
      mounted = false;

      controller.abort();
    };
  }, [routeUserId]);

  /* =======================================================
     SAVE ADMIN PROFILE
     ======================================================= */

  const handleSave = async () => {
    setError("");
    setMessage("");

    /* ===============================================
       VALIDATE NAME
       =============================================== */

    const cleanName = name.trim();

    if (!cleanName) {
      setError(
        "Name cannot be empty."
      );

      return;
    }

    if (cleanName.length < 2) {
      setError(
        "Name must contain at least 2 characters."
      );

      return;
    }

    /* ===============================================
       VALIDATE EMAIL
       =============================================== */

    const cleanEmail =
      email.trim().toLowerCase();

    if (!cleanEmail) {
      setError(
        "Email cannot be empty."
      );

      return;
    }

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      setError(
        "Please enter a valid email address."
      );

      return;
    }

    /* ===============================================
       VALIDATE ADMIN
       =============================================== */

    if (!admin || !admin.id) {
      setError(
        "Admin profile is not available."
      );

      return;
    }

    try {
      setSaving(true);

      console.log(
        "========================================"
      );

      console.log(
        "UPDATING ADMIN PROFILE"
      );

      console.log(
        "Admin ID:",
        admin.id
      );

      console.log(
        "API:",
        `${API_BASE_URL}/users/${admin.id}`
      );

      console.log(
        "========================================"
      );

      /* =============================================
         UPDATED ADMIN DATA

         IMPORTANT:
         Keep the existing ID and role.
         ============================================= */

      const updatedAdmin = {
        ...admin,

        id: admin.id,

        name: cleanName,

        email: cleanEmail,

        phone: phone.trim(),

        role: "ADMIN",
      };

      /* ===============================================
         UPDATE BACKEND
         =============================================== */

      const response = await axios.put(
        `${API_BASE_URL}/users/${admin.id}`,
        updatedAdmin,
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 10000,
        }
      );

      console.log(
        "Admin update response:",
        response.data
      );

      /* ===============================================
         GET SAVED ADMIN
         =============================================== */

      const savedAdmin =
        response.data ||
        updatedAdmin;

      const savedRole =
        savedAdmin.role ||
        savedAdmin.userRole ||
        "ADMIN";

      if (
        String(savedRole)
          .trim()
          .toUpperCase() !== "ADMIN"
      ) {
        setError(
          "The server returned an invalid administrator account."
        );

        return;
      }

      /* ===============================================
         NORMALIZE SAVED ADMIN
         =============================================== */

      const normalizedAdmin = {
        ...savedAdmin,

        id:
          savedAdmin.id ||
          admin.id,

        adminId:
          savedAdmin.adminId ||
          savedAdmin.id ||
          admin.id,

        role: "ADMIN",
      };

      /* ===============================================
         UPDATE STATE
         =============================================== */

      setAdmin(
        normalizedAdmin
      );

      setName(
        normalizedAdmin.name || ""
      );

      setEmail(
        normalizedAdmin.email || ""
      );

      setPhone(
        normalizedAdmin.phone || ""
      );

      /* ===============================================
         UPDATE SESSION
         =============================================== */

      localStorage.setItem(
        ADMIN_STORAGE_KEY,
        JSON.stringify(normalizedAdmin)
      );

      localStorage.setItem(
        "adminId",
        String(normalizedAdmin.id)
      );

      /* ===============================================
         REMOVE USER SESSION IF IT IS ADMIN
         =============================================== */

      const loggedInUser =
        localStorage.getItem(
          "loggedInUser"
        );

      if (loggedInUser) {
        try {
          const currentUser =
            JSON.parse(loggedInUser);

          const currentRole =
            currentUser?.role ||
            currentUser?.userRole ||
            "";

          if (
            String(currentRole)
              .trim()
              .toUpperCase() ===
            "ADMIN"
          ) {
            localStorage.removeItem(
              "loggedInUser"
            );
          }
        } catch (storageError) {
          console.error(
            "Unable to validate user session:",
            storageError
          );
        }
      }

      /* ===============================================
         EXIT EDIT MODE
         =============================================== */

      setEditing(false);

      /* ===============================================
         SUCCESS
         =============================================== */

      setMessage(
        "Admin profile updated successfully."
      );

      /* ===============================================
         NOTIFY APP
         =============================================== */

      window.dispatchEvent(
        new Event("adminAuthChange")
      );
    } catch (requestError) {
      console.error(
        "========================================"
      );

      console.error(
        "ERROR UPDATING ADMIN PROFILE:"
      );

      console.error(
        requestError
      );

      console.error(
        "========================================"
      );

      setError(
        getErrorMessage(
          requestError,
          "Unable to update admin profile."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  /* =======================================================
     EDIT PROFILE
     ======================================================= */

  const handleEdit = () => {
    setMessage("");
    setError("");

    setName(
      admin?.name || ""
    );

    setEmail(
      admin?.email || ""
    );

    setPhone(
      admin?.phone || ""
    );

    setEditing(true);
  };

  /* =======================================================
     CANCEL EDIT
     ======================================================= */

  const handleCancel = () => {
    setName(
      admin?.name || ""
    );

    setEmail(
      admin?.email || ""
    );

    setPhone(
      admin?.phone || ""
    );

    setEditing(false);

    setError("");

    setMessage("");
  };

  /* =======================================================
     LOGOUT
     ======================================================= */

  const handleLogout = () => {
    const confirmLogout =
      window.confirm(
        "Are you sure you want to logout?"
      );

    if (!confirmLogout) {
      return;
    }

    localStorage.removeItem(
      ADMIN_STORAGE_KEY
    );

    localStorage.removeItem(
      "adminId"
    );

    /* ===============================================
       REMOVE ADMIN USER SESSION
       =============================================== */

    const loggedInUser =
      localStorage.getItem(
        "loggedInUser"
      );

    if (loggedInUser) {
      try {
        const user =
          JSON.parse(loggedInUser);

        const role =
          user?.role ||
          user?.userRole ||
          "";

        if (
          String(role)
            .trim()
            .toUpperCase() ===
          "ADMIN"
        ) {
          localStorage.removeItem(
            "loggedInUser"
          );
        }
      } catch (storageError) {
        console.error(
          "Unable to validate user session:",
          storageError
        );
      }
    }

    /* ===============================================
       NOTIFY APP
       =============================================== */

    window.dispatchEvent(
      new Event("adminAuthChange")
    );

    /* ===============================================
       ADMIN LOGIN
       =============================================== */

    navigate(
      "/admin/login",
      {
        replace: true,
      }
    );
  };

  /* =======================================================
     LOADING SCREEN
     ======================================================= */

  if (loading) {
    return (
      <div className="admin-profile-loading">

        <div className="admin-profile-spinner">
        </div>

        <h2>
          Loading Admin Profile...
        </h2>

        <p>
          Please wait while the administrator
          profile is being loaded.
        </p>

      </div>
    );
  }

  /* =======================================================
     ERROR WITHOUT ADMIN
     ======================================================= */

  if (error && !admin) {
    return (
      <div className="admin-profile-loading">

        <div className="admin-profile-error-icon">
          ⚠️
        </div>

        <h2>
          Unable to Load Admin Profile
        </h2>

        <p>
          {error}
        </p>

        <button
          type="button"
          className="admin-login-button"
          onClick={() =>
            navigate(
              "/admin/login",
              {
                replace: true,
              }
            )
          }
        >
          Go to Admin Login
        </button>

      </div>
    );
  }

  /* =======================================================
     ADMIN NOT FOUND
     ======================================================= */

  if (!admin) {
    return (
      <div className="admin-profile-loading">

        <div className="admin-profile-error-icon">
          ?
        </div>

        <h2>
          Admin Profile Not Found
        </h2>

        <p>
          The administrator profile
          could not be found.
        </p>

        <button
          type="button"
          className="admin-login-button"
          onClick={() =>
            navigate(
              "/admin/login",
              {
                replace: true,
              }
            )
          }
        >
          Go to Admin Login
        </button>

      </div>
    );
  }

  /* =======================================================
     ADMIN DISPLAY DATA
     ======================================================= */

  const adminName =
    admin.name ||
    "Administrator";

  const adminEmail =
    admin.email ||
    "No email available";

  const adminPhone =
    admin.phone ||
    "Not provided";

  const adminRole =
    admin.role ||
    "ADMIN";

  const firstLetter =
    adminName
      .charAt(0)
      .toUpperCase();

  /* =======================================================
     PAGE
     ======================================================= */

  return (
    <div className="admin-profile-page">

      {/* ===================================================
          HEADER
      =================================================== */}

      <section className="admin-profile-header">

        <div className="admin-profile-header-content">

          <span className="admin-profile-eyebrow">
            ADMINISTRATION
          </span>

          <h1>
            Admin Profile
          </h1>

          <p>
            Manage your account information
            and administrator details.
          </p>

        </div>

      </section>


      {/* ===================================================
          MAIN CONTENT
      =================================================== */}

      <main className="admin-profile-content">

        {/* =================================================
            SUCCESS MESSAGE
        ================================================= */}

        {message && (
          <div className="admin-profile-success">

            <span>
              ✓
            </span>

            <p>
              {message}
            </p>

          </div>
        )}


        {/* =================================================
            ERROR MESSAGE
        ================================================= */}

        {error && admin && (
          <div className="admin-profile-error">

            <span>
              ⚠️
            </span>

            <p>
              {error}
            </p>

          </div>
        )}


        {/* =================================================
            PROFILE CARD
        ================================================= */}

        <section className="admin-profile-card">

          {/* ===============================================
              PROFILE TOP
          =============================================== */}

          <div className="admin-profile-top">

            <div className="admin-avatar">
              {firstLetter}
            </div>

            <div className="admin-profile-heading">

              <span className="admin-badge">
                ADMIN
              </span>

              <h2>
                {adminName}
              </h2>

              <p>
                {adminEmail}
              </p>

            </div>

          </div>


          {/* ===============================================
              DIVIDER
          =============================================== */}

          <div className="admin-profile-divider">
          </div>


          {/* ===============================================
              PERSONAL INFORMATION
          =============================================== */}

          <div className="admin-profile-section">

            <div className="admin-section-heading">

              <div>

                <span>
                  PERSONAL INFORMATION
                </span>

                <h3>
                  Account Details
                </h3>

              </div>

            </div>


            <div className="admin-profile-grid">

              {/* NAME */}

              <div className="admin-profile-field">

                <label>
                  Full Name
                </label>

                {editing ? (

                  <input
                    type="text"
                    value={name}
                    onChange={(event) =>
                      setName(
                        event.target.value
                      )
                    }
                    placeholder="Enter your name"
                    disabled={saving}
                    maxLength={100}
                  />

                ) : (

                  <div className="admin-profile-value">
                    {adminName}
                  </div>

                )}

              </div>


              {/* EMAIL */}

              <div className="admin-profile-field">

                <label>
                  Email Address
                </label>

                {editing ? (

                  <input
                    type="email"
                    value={email}
                    onChange={(event) =>
                      setEmail(
                        event.target.value
                      )
                    }
                    placeholder="Enter your email"
                    disabled={saving}
                    maxLength={150}
                  />

                ) : (

                  <div className="admin-profile-value">
                    {adminEmail}
                  </div>

                )}

              </div>


              {/* PHONE */}

              <div className="admin-profile-field">

                <label>
                  Phone Number
                </label>

                {editing ? (

                  <input
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(event) => {

                      const value =
                        event.target.value.replace(
                          /\D/g,
                          ""
                        );

                      if (
                        value.length <= 10
                      ) {
                        setPhone(value);
                      }

                    }}
                    placeholder="Enter your phone"
                    disabled={saving}
                    maxLength={10}
                  />

                ) : (

                  <div className="admin-profile-value">
                    {adminPhone}
                  </div>

                )}

              </div>


              {/* ROLE */}

              <div className="admin-profile-field">

                <label>
                  Account Role
                </label>

                <div className="admin-profile-value">

                  <span className="admin-role">
                    {String(
                      adminRole
                    ).toUpperCase()}
                  </span>

                </div>

              </div>

            </div>

          </div>


          {/* ===============================================
              ACCOUNT INFORMATION
          =============================================== */}

          <div className="admin-profile-section">

            <div className="admin-section-heading">

              <div>

                <span>
                  ACCOUNT INFORMATION
                </span>

                <h3>
                  Administrator Access
                </h3>

              </div>

            </div>


            <div className="admin-account-info">

              {/* STATUS */}

              <div className="admin-info-row">

                <span>
                  Account Status
                </span>

                <strong className="status-active">
                  ● Active
                </strong>

              </div>


              {/* ACCESS */}

              <div className="admin-info-row">

                <span>
                  Access Level
                </span>

                <strong>
                  Administrator
                </strong>

              </div>


              {/* USER ID */}

              <div className="admin-info-row">

                <span>
                  User ID
                </span>

                <strong>
                  #{admin.id || "N/A"}
                </strong>

              </div>

            </div>

          </div>


          {/* ===============================================
              ACTIONS
          =============================================== */}

          <div className="admin-profile-actions">

            {!editing ? (

              <>

                <button
                  type="button"
                  className="admin-edit-button"
                  onClick={handleEdit}
                >
                  ✏️ Edit Profile
                </button>

                <button
                  type="button"
                  className="admin-logout-button"
                  onClick={handleLogout}
                >
                  Logout
                </button>

              </>

            ) : (

              <>

                <button
                  type="button"
                  className="admin-save-button"
                  onClick={handleSave}
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : "✓ Save Changes"}
                </button>

                <button
                  type="button"
                  className="admin-cancel-button"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>

              </>

            )}

          </div>

        </section>

      </main>

    </div>
  );
}

export default AdminProfile;
