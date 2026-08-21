import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "../../styles/AdminProfile.css";

const API_BASE_URL = "http://localhost:8080";

const ADMIN_STORAGE_KEY = "loggedInAdmin";

function AdminProfile() {

  const { userId: routeUserId } = useParams();

  const navigate = useNavigate();

  // =========================================================
  // STATES
  // =========================================================

  const [admin, setAdmin] = useState(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [editing, setEditing] = useState(false);

  const [name, setName] = useState("");

  const [email, setEmail] = useState("");

  const [phone, setPhone] = useState("");

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");


  // =========================================================
  // GET ADMIN SESSION
  // =========================================================

  const getAdminSession = () => {

    const savedAdmin =
      localStorage.getItem(
        ADMIN_STORAGE_KEY
      );

    if (!savedAdmin) {
      return null;
    }

    try {

      const parsedAdmin =
        JSON.parse(savedAdmin);

      if (
        !parsedAdmin ||
        !parsedAdmin.id
      ) {
        localStorage.removeItem(
          ADMIN_STORAGE_KEY
        );

        return null;
      }

      const role =
        parsedAdmin.role ||
        parsedAdmin.userRole ||
        "";

      if (
        String(role)
          .trim()
          .toUpperCase() !== "ADMIN"
      ) {

        localStorage.removeItem(
          ADMIN_STORAGE_KEY
        );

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

      localStorage.removeItem(
        ADMIN_STORAGE_KEY
      );

      return null;
    }
  };


  // =========================================================
  // LOAD ADMIN PROFILE
  // =========================================================

  useEffect(() => {

    let mounted = true;

    const loadAdminProfile = async () => {

      try {

        setLoading(true);

        setError("");

        setMessage("");


        // ===================================================
        // GET ADMIN FROM LOCAL STORAGE
        // ===================================================

        const loggedInAdmin =
          getAdminSession();


        if (!loggedInAdmin) {

          if (mounted) {

            setAdmin(null);

            setError(
              "Admin session is missing. Please login again."
            );

            setLoading(false);
          }

          return;
        }


        // ===================================================
        // DETERMINE ADMIN ID
        // ===================================================

        const adminId =
          routeUserId ||
          loggedInAdmin.id;


        if (!adminId) {

          if (mounted) {

            setAdmin(null);

            setError(
              "Admin ID is missing."
            );

            setLoading(false);
          }

          return;
        }


        console.log(
          "Loading admin profile for ID:",
          adminId
        );


        // ===================================================
        // GET ADMIN FROM BACKEND
        // ===================================================

        const response =
          await axios.get(
            `${API_BASE_URL}/users/${adminId}`
          );


        if (!mounted) {
          return;
        }


        // ===================================================
        // CHECK RESPONSE
        // ===================================================

        if (!response.data) {

          setAdmin(null);

          setError(
            "Admin profile was not found."
          );

          return;
        }


        const user =
          response.data;


        // ===================================================
        // CHECK ROLE
        // ===================================================

        const role =
          user.role ||
          user.userRole ||
          "";

        const normalizedRole =
          String(role)
            .trim()
            .toUpperCase();


        if (
          normalizedRole !== "ADMIN"
        ) {

          setAdmin(null);

          setError(
            "Access denied. This account is not an administrator."
          );

          return;
        }


        // ===================================================
        // NORMALIZE ADMIN
        // ===================================================

        const normalizedAdmin = {

          ...user,

          id:
            user.id ||
            adminId,

          role: "ADMIN",
        };


        // ===================================================
        // UPDATE STATE
        // ===================================================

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


        // ===================================================
        // UPDATE SESSION
        // ===================================================

        localStorage.setItem(
          ADMIN_STORAGE_KEY,
          JSON.stringify(
            normalizedAdmin
          )
        );


        window.dispatchEvent(
          new Event(
            "adminAuthChange"
          )
        );

      } catch (error) {

        console.error(
          "Error loading admin profile:",
          error
        );


        if (!mounted) {
          return;
        }


        setAdmin(null);


        // ===================================================
        // BACKEND ERROR
        // ===================================================

        if (error.response) {

          const status =
            error.response.status;

          const data =
            error.response.data;


          if (
            status === 404
          ) {

            setError(
              "Admin profile was not found."
            );

          } else if (
            status === 403
          ) {

            setError(
              "Access denied. You do not have administrator permission."
            );

          } else if (
            typeof data === "string"
          ) {

            setError(data);

          } else if (
            data?.message
          ) {

            setError(
              data.message
            );

          } else if (
            data?.error
          ) {

            setError(
              data.error
            );

          } else if (
            status >= 500
          ) {

            setError(
              "Server error. Please try again."
            );

          } else {

            setError(
              "Unable to load admin profile."
            );
          }

        // ===================================================
        // CONNECTION ERROR
        // ===================================================

        } else if (
          error.request
        ) {

          setError(
            "Unable to connect to the backend server. Make sure Spring Boot is running on port 8080."
          );

        } else {

          setError(
            "Something went wrong. Please try again."
          );
        }

      } finally {

        if (mounted) {

          setLoading(false);
        }
      }
    };


    loadAdminProfile();


    return () => {

      mounted = false;
    };

  }, [routeUserId]);


  // =========================================================
  // SAVE ADMIN PROFILE
  // =========================================================

  const handleSave = async () => {

    setError("");

    setMessage("");


    // =======================================================
    // NAME
    // =======================================================

    const cleanName =
      name.trim();

    if (!cleanName) {

      setError(
        "Name cannot be empty."
      );

      return;
    }


    // =======================================================
    // EMAIL
    // =======================================================

    const cleanEmail =
      email.trim().toLowerCase();

    if (!cleanEmail) {

      setError(
        "Email cannot be empty."
      );

      return;
    }


    // =======================================================
    // EMAIL VALIDATION
    // =======================================================

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


    if (
      !emailPattern.test(
        cleanEmail
      )
    ) {

      setError(
        "Please enter a valid email address."
      );

      return;
    }


    // =======================================================
    // ADMIN CHECK
    // =======================================================

    if (!admin || !admin.id) {

      setError(
        "Admin profile is not available."
      );

      return;
    }


    try {

      setSaving(true);


      // =====================================================
      // UPDATED ADMIN
      // =====================================================

      const updatedAdmin = {

        ...admin,

        name: cleanName,

        email: cleanEmail,

        phone: phone.trim(),

        role: "ADMIN",
      };


      // =====================================================
      // UPDATE BACKEND
      // =====================================================

      const response =
        await axios.put(
          `${API_BASE_URL}/users/${admin.id}`,
          updatedAdmin
        );


      // =====================================================
      // SAVED ADMIN
      // =====================================================

      const savedAdmin =
        response.data ||
        updatedAdmin;


      // =====================================================
      // VERIFY ROLE
      // =====================================================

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


      // =====================================================
      // NORMALIZE
      // =====================================================

      const normalizedAdmin = {

        ...savedAdmin,

        id:
          savedAdmin.id ||
          admin.id,

        role: "ADMIN",
      };


      // =====================================================
      // UPDATE STATE
      // =====================================================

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


      // =====================================================
      // UPDATE ADMIN SESSION
      // =====================================================

      localStorage.setItem(
        ADMIN_STORAGE_KEY,
        JSON.stringify(
          normalizedAdmin
        )
      );


      // =====================================================
      // REMOVE ADMIN FROM USER SESSION
      // =====================================================

      const loggedInUser =
        localStorage.getItem(
          "loggedInUser"
        );


      if (loggedInUser) {

        try {

          const currentUser =
            JSON.parse(
              loggedInUser
            );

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


      // =====================================================
      // EXIT EDIT MODE
      // =====================================================

      setEditing(false);


      // =====================================================
      // SUCCESS
      // =====================================================

      setMessage(
        "Admin profile updated successfully."
      );


      // =====================================================
      // NOTIFY APP
      // =====================================================

      window.dispatchEvent(
        new Event(
          "adminAuthChange"
        )
      );

    } catch (error) {

      console.error(
        "Unable to update admin profile:",
        error
      );


      if (error.response) {

        const status =
          error.response.status;

        const data =
          error.response.data;


        if (
          status === 404
        ) {

          setError(
            "Admin profile was not found."
          );

        } else if (
          status === 400
        ) {

          setError(
            "Invalid admin profile information."
          );

        } else if (
          typeof data === "string"
        ) {

          setError(data);

        } else if (
          data?.message
        ) {

          setError(
            data.message
          );

        } else if (
          data?.error
        ) {

          setError(
            data.error
          );

        } else if (
          status >= 500
        ) {

          setError(
            "Server error while updating profile."
          );

        } else {

          setError(
            "Unable to update admin profile."
          );
        }

      } else if (
        error.request
      ) {

        setError(
          "Unable to connect to the backend server. Make sure Spring Boot is running."
        );

      } else {

        setError(
          "Something went wrong while updating the profile."
        );
      }

    } finally {

      setSaving(false);
    }
  };


  // =========================================================
  // CANCEL EDIT
  // =========================================================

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


  // =========================================================
  // EDIT
  // =========================================================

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


  // =========================================================
  // LOGOUT
  // =========================================================

  const handleLogout = () => {

    const confirmLogout =
      window.confirm(
        "Are you sure you want to logout?"
      );


    if (!confirmLogout) {
      return;
    }


    // =======================================================
    // REMOVE ADMIN SESSION
    // =======================================================

    localStorage.removeItem(
      ADMIN_STORAGE_KEY
    );


    // =======================================================
    // REMOVE ADMIN USER SESSION
    // =======================================================

    const loggedInUser =
      localStorage.getItem(
        "loggedInUser"
      );


    if (loggedInUser) {

      try {

        const user =
          JSON.parse(
            loggedInUser
          );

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

      } catch (error) {

        console.error(
          "Unable to validate user session:",
          error
        );
      }
    }


    // =======================================================
    // NOTIFY APP
    // =======================================================

    window.dispatchEvent(
      new Event(
        "adminAuthChange"
      )
    );


    // =======================================================
    // ADMIN LOGIN
    // =======================================================

    navigate(
      "/admin/login",
      {
        replace: true,
      }
    );
  };


  // =========================================================
  // LOADING
  // =========================================================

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


  // =========================================================
  // ERROR WITHOUT ADMIN
  // =========================================================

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


  // =========================================================
  // ADMIN NOT FOUND
  // =========================================================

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


  // =========================================================
  // ADMIN DATA
  // =========================================================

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


  // =========================================================
  // PAGE
  // =========================================================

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
                    value={phone}
                    onChange={(event) =>
                      setPhone(
                        event.target.value
                      )
                    }
                    placeholder="Enter your phone"
                    disabled={saving}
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