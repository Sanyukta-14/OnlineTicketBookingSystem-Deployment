import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import axios from "axios";
import { useNavigate } from "react-router-dom";

import "../../styles/AdminDashboard.css";

/* =========================================================
   ADMIN DASHBOARD
   ========================================================= */

/*
  DOCKER PORT MAPPING

  Browser
      ↓
  localhost:8081
      ↓
  Docker
      ↓
  Spring Boot container :8080

  Therefore:
  FRONTEND MUST USE 8081
*/

const API_BASE_URL = "http://localhost:8081";

/* =========================================================
   API ENDPOINTS
   ========================================================= */

const USERS_API = `${API_BASE_URL}/users`;
const EVENTS_API = `${API_BASE_URL}/events`;
const BOOKINGS_API = `${API_BASE_URL}/bookings`;

/* =========================================================
   AXIOS CONFIG
   ========================================================= */

const API_CONFIG = {
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
};

/* =========================================================
   ADMIN DASHBOARD
   ========================================================= */

function AdminDashboard() {
  const navigate = useNavigate();

  /* =======================================================
     ADMIN SESSION
     ======================================================= */

  const getAdminFromStorage = useCallback(() => {
    const savedAdmin = localStorage.getItem("loggedInAdmin");

    if (!savedAdmin) {
      return null;
    }

    try {
      const adminData = JSON.parse(savedAdmin);

      const role =
        typeof adminData?.role === "string"
          ? adminData.role.trim().toUpperCase()
          : "";

      /*
        Admin session must contain:
        1. id
        2. ADMIN role
      */

      if (!adminData?.id || role !== "ADMIN") {
        localStorage.removeItem("loggedInAdmin");
        localStorage.removeItem("adminId");

        return null;
      }

      return {
        ...adminData,
        role: "ADMIN",
      };
    } catch (error) {
      console.error("Invalid admin session:", error);

      localStorage.removeItem("loggedInAdmin");
      localStorage.removeItem("adminId");

      return null;
    }
  }, []);

  /* =======================================================
     ADMIN STATE
     ======================================================= */

  const [admin, setAdmin] = useState(getAdminFromStorage);

  /* =======================================================
     DATA STATE
     ======================================================= */

  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);

  /* =======================================================
     UI STATE
     ======================================================= */

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  /*
    Backend connection status

    checking
    online
    offline
  */
  const [backendStatus, setBackendStatus] =
    useState("checking");

  /* =======================================================
     ERROR MESSAGE HELPER
     ======================================================= */

  const getErrorMessage = useCallback(
    (error, defaultMessage) => {
      /* ---------------------------------------------------
         BACKEND RESPONDED
         --------------------------------------------------- */

      if (error?.response) {
        const status = error.response.status;
        const data = error.response.data;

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
            return "Invalid request sent to the backend.";

          case 401:
            return "You are not authorized to access this data.";

          case 403:
            return "Access denied.";

          case 404:
            return "Requested API endpoint was not found.";

          case 409:
            return "Data conflict occurred.";

          case 500:
            return "Spring Boot server error.";

          default:
            return `Backend returned status ${status}.`;
        }
      }

      /* ---------------------------------------------------
         NETWORK ERROR
         --------------------------------------------------- */

      if (error?.request) {
        return (
          "Unable to connect to Spring Boot backend. " +
          "Please make sure Docker and the backend are running " +
          "and that port 8081 is available."
        );
      }

      /* ---------------------------------------------------
         OTHER ERROR
         --------------------------------------------------- */

      return defaultMessage;
    },
    []
  );

  /* =======================================================
     EXTRACT ARRAY FROM API RESPONSE
     ======================================================= */

  const extractArray = useCallback((response) => {
    /* Direct array */

    if (Array.isArray(response?.data)) {
      return response.data;
    }

    /* Spring Page response */

    if (
      Array.isArray(
        response?.data?.content
      )
    ) {
      return response.data.content;
    }

    /* Wrapped data */

    if (
      Array.isArray(
        response?.data?.data
      )
    ) {
      return response.data.data;
    }

    return [];
  }, []);

  /* =======================================================
     LOAD DASHBOARD DATA
     ======================================================= */

  const fetchDashboardData = useCallback(
    async (signal) => {
      console.log(
        "========================================"
      );

      console.log(
        "ADMIN DASHBOARD API REQUEST"
      );

      console.log(
        "Users API:",
        USERS_API
      );

      console.log(
        "Events API:",
        EVENTS_API
      );

      console.log(
        "Bookings API:",
        BOOKINGS_API
      );

      console.log(
        "========================================"
      );

      const results =
        await Promise.allSettled([
          axios.get(
            USERS_API,
            {
              ...API_CONFIG,
              signal,
            }
          ),

          axios.get(
            EVENTS_API,
            {
              ...API_CONFIG,
              signal,
            }
          ),

          axios.get(
            BOOKINGS_API,
            {
              ...API_CONFIG,
              signal,
            }
          ),
        ]);

      /* Component was unmounted */

      if (signal?.aborted) {
        return null;
      }

      /* ===================================================
         USERS
         =================================================== */

      let usersData = [];

      if (
        results[0].status ===
        "fulfilled"
      ) {
        usersData =
          extractArray(
            results[0].value
          );

        console.log(
          "Users loaded:",
          usersData
        );
      } else {
        console.error(
          "Users API error:",
          results[0].reason
        );
      }

      /* ===================================================
         EVENTS
         =================================================== */

      let eventsData = [];

      if (
        results[1].status ===
        "fulfilled"
      ) {
        eventsData =
          extractArray(
            results[1].value
          );

        console.log(
          "Events loaded:",
          eventsData
        );
      } else {
        console.error(
          "Events API error:",
          results[1].reason
        );
      }

      /* ===================================================
         BOOKINGS
         =================================================== */

      let bookingsData = [];

      if (
        results[2].status ===
        "fulfilled"
      ) {
        bookingsData =
          extractArray(
            results[2].value
          );

        console.log(
          "Bookings loaded:",
          bookingsData
        );
      } else {
        console.error(
          "Bookings API error:",
          results[2].reason
        );
      }

      /* ===================================================
         FAILED REQUESTS
         =================================================== */

      const failedRequests =
        results.filter(
          (result) =>
            result.status ===
            "rejected"
        );

      /* ===================================================
         BACKEND STATUS
         =================================================== */

      /*
        If at least one API successfully responds,
        backend is reachable.

        If all three fail,
        backend is considered offline.
      */

      const successfulRequests =
        results.filter(
          (result) =>
            result.status ===
            "fulfilled"
        );

      const isBackendOnline =
        successfulRequests.length > 0;

      let dashboardError = "";

      /* ===================================================
         ALL FAILED
         =================================================== */

      if (
        failedRequests.length === 3
      ) {
        dashboardError =
          getErrorMessage(
            failedRequests[0].reason,
            "Unable to load dashboard data."
          );
      }

      /* ===================================================
         SOME FAILED
         =================================================== */

      else if (
        failedRequests.length > 0
      ) {
        dashboardError =
          "Some dashboard information could not be loaded.";
      }

      return {
        users: usersData,
        events: eventsData,
        bookings: bookingsData,
        error: dashboardError,
        backendOnline:
          isBackendOnline,
      };
    },
    [
      extractArray,
      getErrorMessage,
    ]
  );

  /* =======================================================
     INITIAL DASHBOARD LOAD
     ======================================================= */

  useEffect(() => {
    let mounted = true;

    const controller =
      new AbortController();

    const loadDashboard =
      async () => {
        try {
          const result =
            await fetchDashboardData(
              controller.signal
            );

          if (
            !mounted ||
            !result
          ) {
            return;
          }

          setUsers(
            result.users
          );

          setEvents(
            result.events
          );

          setBookings(
            result.bookings
          );

          setError(
            result.error
          );

          setBackendStatus(
            result.backendOnline
              ? "online"
              : "offline"
          );
        } catch (error) {
          if (
            !mounted ||
            controller.signal.aborted
          ) {
            return;
          }

          console.error(
            "Dashboard loading error:",
            error
          );

          setError(
            getErrorMessage(
              error,
              "Unable to load dashboard."
            )
          );

          setBackendStatus(
            "offline"
          );
        } finally {
          if (mounted) {
            setLoading(false);
          }
        }
      };

    loadDashboard();

    return () => {
      mounted = false;

      controller.abort();
    };
  }, [
    fetchDashboardData,
    getErrorMessage,
  ]);

  /* =======================================================
     ADMIN AUTH CHANGE LISTENER
     ======================================================= */

  useEffect(() => {
    const handleAdminAuthChange =
      () => {
        const updatedAdmin =
          getAdminFromStorage();

        setAdmin(
          updatedAdmin
        );

        if (!updatedAdmin) {
          navigate(
            "/admin/login",
            {
              replace: true,
            }
          );
        }
      };

    window.addEventListener(
      "adminAuthChange",
      handleAdminAuthChange
    );

    window.addEventListener(
      "storage",
      handleAdminAuthChange
    );

    return () => {
      window.removeEventListener(
        "adminAuthChange",
        handleAdminAuthChange
      );

      window.removeEventListener(
        "storage",
        handleAdminAuthChange
      );
    };
  }, [
    getAdminFromStorage,
    navigate,
  ]);

  /* =======================================================
     STATISTICS
     ======================================================= */

  const stats = useMemo(() => {
    const totalRevenue =
      bookings.reduce(
        (total, booking) => {
          const amount =
            Number(
              booking?.totalAmount ??
                booking?.amount ??
                booking?.totalPrice ??
                booking?.price ??
                0
            );

          if (
            Number.isFinite(amount)
          ) {
            return (
              total + amount
            );
          }

          return total;
        },
        0
      );

    return {
      totalUsers:
        users.length,

      totalEvents:
        events.length,

      totalBookings:
        bookings.length,

      totalRevenue,
    };
  }, [
    users,
    events,
    bookings,
  ]);

  /* =======================================================
     REFRESH DASHBOARD
     ======================================================= */

  const handleRefresh =
    async () => {
      if (refreshing) {
        return;
      }

      const controller =
        new AbortController();

      try {
        setRefreshing(true);
        setError("");
        setBackendStatus("checking");

        const result =
          await fetchDashboardData(
            controller.signal
          );

        if (!result) {
          return;
        }

        setUsers(
          result.users
        );

        setEvents(
          result.events
        );

        setBookings(
          result.bookings
        );

        setError(
          result.error
        );

        setBackendStatus(
          result.backendOnline
            ? "online"
            : "offline"
        );
      } catch (error) {
        console.error(
          "Dashboard refresh error:",
          error
        );

        setError(
          getErrorMessage(
            error,
            "Unable to refresh dashboard."
          )
        );

        setBackendStatus(
          "offline"
        );
      } finally {
        setRefreshing(false);
      }
    };

  /* =======================================================
     ADMIN LOGOUT
     ======================================================= */

  const handleAdminLogout =
    () => {
      const confirmLogout =
        window.confirm(
          "Are you sure you want to logout from the admin panel?"
        );

      if (!confirmLogout) {
        return;
      }

      localStorage.removeItem(
        "loggedInAdmin"
      );

      localStorage.removeItem(
        "adminId"
      );

      setAdmin(null);

      window.dispatchEvent(
        new Event(
          "adminAuthChange"
        )
      );

      navigate(
        "/admin/login",
        {
          replace: true,
        }
      );
    };

  /* =======================================================
     ADMIN PROFILE
     ======================================================= */

  const handleAdminProfile =
    () => {
      navigate(
        "/admin/profile"
      );
    };

  /* =======================================================
     PROFILE KEYBOARD ACCESS
     ======================================================= */

  const handleProfileKeyDown =
    (event) => {
      if (
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();

        handleAdminProfile();
      }
    };

  /* =======================================================
     RECENT USERS
     ======================================================= */

  const recentUsers =
    useMemo(() => {
      return [...users]
        .reverse()
        .slice(0, 5);
    }, [users]);

  /* =======================================================
     RECENT BOOKINGS
     ======================================================= */

  const recentBookings =
    useMemo(() => {
      return [...bookings]
        .reverse()
        .slice(0, 5);
    }, [bookings]);

  /* =======================================================
     SESSION CHECK
     ======================================================= */

  if (!admin) {
    return null;
  }

  /* =======================================================
     LOADING SCREEN
     ======================================================= */

  if (loading) {
    return (
      <div className="admin-page-message">
        <div className="admin-loading-icon">
          ⏳
        </div>

        <h2>
          Loading Admin Dashboard...
        </h2>

        <p>
          Connecting to TicketBook
          backend...
        </p>
      </div>
    );
  }

  /* =======================================================
     DASHBOARD
     ======================================================= */

  return (
    <div className="admin-dashboard-page">

      {/* ===================================================
          HEADER
      =================================================== */}

      <header className="admin-dashboard-header">

        <div className="admin-header-left">

          <div className="admin-dashboard-logo">
            🛡️
          </div>

          <div>
            <h1>
              Admin Dashboard
            </h1>

            <p>
              TicketBook Administration Panel
            </p>
          </div>

        </div>

        {/* =================================================
            HEADER RIGHT
        ================================================= */}

        <div className="admin-header-right">

          {/* ADMIN PROFILE */}

          <div
            className="admin-profile"
            onClick={
              handleAdminProfile
            }
            onKeyDown={
              handleProfileKeyDown
            }
            role="button"
            tabIndex={0}
            title="View Admin Profile"
          >

            <div className="admin-avatar">

              {admin?.name
                ? admin.name
                    .charAt(0)
                    .toUpperCase()
                : "A"}

            </div>

            <div className="admin-profile-info">

              <strong>
                {admin?.name ||
                  "Administrator"}
              </strong>

              <span>
                Administrator
              </span>

            </div>

            <span className="admin-profile-arrow">
              →
            </span>

          </div>

          {/* LOGOUT */}

          <button
            type="button"
            className="admin-logout-button"
            onClick={
              handleAdminLogout
            }
          >
            Logout
          </button>

        </div>

      </header>

      {/* ===================================================
          MAIN CONTENT
      =================================================== */}

      <main className="admin-dashboard-content">

        {/* WELCOME */}

        <section className="admin-welcome-section">

          <div>

            <h2>
              Welcome back,{" "}
              {admin?.name ||
                "Administrator"}{" "}
              👋
            </h2>

            <p>
              Here's what's happening
              with your TicketBook system.
            </p>

          </div>

          <button
            type="button"
            className="admin-refresh-button"
            onClick={
              handleRefresh
            }
            disabled={refreshing}
          >
            {refreshing
              ? "↻ Refreshing..."
              : "↻ Refresh"}
          </button>

        </section>

        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <div
            className="admin-dashboard-error"
            role="alert"
          >
            <span>
              ⚠️
            </span>

            <span>
              {error}
            </span>
          </div>
        )}

        {/* =================================================
            STATISTICS
        ================================================= */}

        <section className="admin-stats-grid">

          {/* USERS */}

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              👥
            </div>

            <div className="admin-stat-content">

              <span>
                Total Users
              </span>

              <strong>
                {stats.totalUsers}
              </strong>

              <small>
                Registered accounts
              </small>

            </div>

          </div>

          {/* EVENTS */}

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              🎫
            </div>

            <div className="admin-stat-content">

              <span>
                Total Events
              </span>

              <strong>
                {stats.totalEvents}
              </strong>

              <small>
                Available events
              </small>

            </div>

          </div>

          {/* BOOKINGS */}

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              📋
            </div>

            <div className="admin-stat-content">

              <span>
                Total Bookings
              </span>

              <strong>
                {stats.totalBookings}
              </strong>

              <small>
                Ticket bookings
              </small>

            </div>

          </div>

          {/* REVENUE */}

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              💰
            </div>

            <div className="admin-stat-content">

              <span>
                Total Revenue
              </span>

              <strong>
                ₹
                {stats.totalRevenue.toLocaleString(
                  "en-IN"
                )}
              </strong>

              <small>
                Booking revenue
              </small>

            </div>

          </div>

        </section>

        {/* =================================================
            MANAGEMENT
        ================================================= */}

        <section className="admin-management-section">

          {/* USER MANAGEMENT */}

          <div className="admin-management-card">

            <div className="admin-management-icon">
              👥
            </div>

            <div className="admin-management-content">

              <h3>
                User Management
              </h3>

              <p>
                View and manage all
                registered TicketBook users.
              </p>

              <span className="admin-management-count">
                {stats.totalUsers} users
              </span>

            </div>

            <button
              type="button"
              className="admin-management-button"
              onClick={() =>
                navigate(
                  "/admin/users"
                )
              }
            >
              Manage Users →
            </button>

          </div>

          {/* EVENT MANAGEMENT */}

          <div className="admin-management-card">

            <div className="admin-management-icon">
              🎫
            </div>

            <div className="admin-management-content">

              <h3>
                Event Management
              </h3>

              <p>
                Create, update and manage
                ticket booking events.
              </p>

              <span className="admin-management-count">
                {stats.totalEvents} events
              </span>

            </div>

            <button
              type="button"
              className="admin-management-button"
              onClick={() =>
                navigate(
                  "/admin/events"
                )
              }
            >
              Manage Events →
            </button>

          </div>

          {/* BOOKING MANAGEMENT */}

          <div className="admin-management-card">

            <div className="admin-management-icon">
              📋
            </div>

            <div className="admin-management-content">

              <h3>
                Booking Management
              </h3>

              <p>
                View and manage customer
                ticket bookings.
              </p>

              <span className="admin-management-count">
                {stats.totalBookings} bookings
              </span>

            </div>

            <button
              type="button"
              className="admin-management-button"
              onClick={() =>
                navigate(
                  "/admin/bookings"
                )
              }
            >
              Manage Bookings →
            </button>

          </div>

        </section>

        {/* =================================================
            RECENT USERS
        ================================================= */}

        <section className="admin-recent-section">

          <div className="admin-section-header">

            <div>

              <h2>
                Recent Users
              </h2>

              <p>
                Latest registered users
              </p>

            </div>

            <button
              type="button"
              className="admin-view-all-button"
              onClick={() =>
                navigate(
                  "/admin/users"
                )
              }
            >
              View All →
            </button>

          </div>

          {recentUsers.length === 0 ? (

            <div className="admin-empty-state">

              <div>
                👥
              </div>

              <h3>
                No Users Found
              </h3>

              <p>
                There are currently no
                registered users.
              </p>

            </div>

          ) : (

            <div className="admin-users-table-wrapper">

              <table className="admin-users-table">

                <thead>

                  <tr>
                    <th>
                      User
                    </th>

                    <th>
                      Email
                    </th>

                    <th>
                      Phone
                    </th>

                    <th>
                      Role
                    </th>

                    <th>
                      Action
                    </th>
                  </tr>

                </thead>

                <tbody>

                  {recentUsers.map(
                    (user, index) => (

                      <tr
                        key={
                          user?.id ??
                          `user-${index}`
                        }
                      >

                        <td>

                          <div className="admin-table-user">

                            <div className="admin-table-avatar">

                              {user?.name
                                ? user.name
                                    .charAt(0)
                                    .toUpperCase()
                                : "U"}

                            </div>

                            <strong>
                              {user?.name ||
                                "Unknown User"}
                            </strong>

                          </div>

                        </td>

                        <td>
                          {user?.email ||
                            "-"}
                        </td>

                        <td>
                          {user?.phone ||
                            "-"}
                        </td>

                        <td>

                          <span className="admin-role-badge">
                            {user?.role ||
                              "USER"}
                          </span>

                        </td>

                        <td>

                          <button
                            type="button"
                            className="admin-table-action"
                            onClick={() =>
                              navigate(
                                `/users/${user.id}`
                              )
                            }
                          >
                            View
                          </button>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </section>

        {/* =================================================
            RECENT BOOKINGS
        ================================================= */}

        <section className="admin-recent-section">

          <div className="admin-section-header">

            <div>

              <h2>
                Recent Bookings
              </h2>

              <p>
                Latest ticket bookings
              </p>

            </div>

            <button
              type="button"
              className="admin-view-all-button"
              onClick={() =>
                navigate(
                  "/admin/bookings"
                )
              }
            >
              View All →
            </button>

          </div>

          {recentBookings.length === 0 ? (

            <div className="admin-empty-state">

              <div>
                📋
              </div>

              <h3>
                No Bookings Found
              </h3>

              <p>
                There are currently no
                ticket bookings.
              </p>

            </div>

          ) : (

            <div className="admin-bookings-preview">

              {recentBookings.map(
                (booking, index) => {

                  const amount =
                    Number(
                      booking?.totalAmount ??
                        booking?.amount ??
                        booking?.totalPrice ??
                        booking?.price ??
                        0
                    );

                  const eventName =
                    booking?.event?.name ||
                    booking?.eventName ||
                    `Event #${
                      booking?.eventId ||
                      "-"
                    }`;

                  const userName =
                    booking?.user?.name ||
                    booking?.userName ||
                    `User #${
                      booking?.userId ||
                      "-"
                    }`;

                  return (

                    <div
                      className="admin-booking-preview-card"
                      key={
                        booking?.id ||
                        `booking-${index}`
                      }
                    >

                      <div className="admin-booking-preview-icon">
                        🎫
                      </div>

                      <div className="admin-booking-preview-content">

                        <strong>
                          {eventName}
                        </strong>

                        <span>
                          User:{" "}
                          {userName}
                        </span>

                        <small>
                          Booking ID:{" "}
                          {booking?.id ||
                            "-"}
                        </small>

                      </div>

                      <div className="admin-booking-preview-amount">

                        ₹
                        {(
                          Number.isFinite(
                            amount
                          )
                            ? amount
                            : 0
                        ).toLocaleString(
                          "en-IN"
                        )}

                      </div>

                    </div>

                  );
                }
              )}

            </div>

          )}

        </section>

        {/* =================================================
            QUICK ACTIONS
        ================================================= */}

        <section className="admin-quick-actions-section">

          <div className="admin-section-header">

            <div>

              <h2>
                Quick Actions
              </h2>

              <p>
                Frequently used
                administration tools
              </p>

            </div>

          </div>

          <div className="admin-quick-actions-grid">

            {/* USERS */}

            <button
              type="button"
              className="admin-quick-action-card"
              onClick={() =>
                navigate(
                  "/admin/users"
                )
              }
            >

              <span className="admin-quick-action-icon">
                👥
              </span>

              <span>
                Manage Users
              </span>

              <small>
                View and manage accounts
              </small>

            </button>

            {/* EVENTS */}

            <button
              type="button"
              className="admin-quick-action-card"
              onClick={() =>
                navigate(
                  "/admin/events"
                )
              }
            >

              <span className="admin-quick-action-icon">
                🎫
              </span>

              <span>
                Manage Events
              </span>

              <small>
                Create and update events
              </small>

            </button>

            {/* BOOKINGS */}

            <button
              type="button"
              className="admin-quick-action-card"
              onClick={() =>
                navigate(
                  "/admin/bookings"
                )
              }
            >

              <span className="admin-quick-action-icon">
                📋
              </span>

              <span>
                Manage Bookings
              </span>

              <small>
                View ticket bookings
              </small>

            </button>

          </div>

        </section>

        {/* =================================================
            SYSTEM INFORMATION
        ================================================= */}

        <section className="admin-system-section">

          {/* SYSTEM STATUS */}

          <div className="admin-system-card">

            <div className="admin-system-icon">
              ⚙️
            </div>

            <div>

              <h3>
                System Status
              </h3>

              <p>
                TicketBook backend connection
              </p>

            </div>

            {backendStatus === "online" && (
              <span className="admin-status-online">
                ● Online
              </span>
            )}

            {backendStatus === "offline" && (
              <span className="admin-status-offline">
                ● Offline
              </span>
            )}

            {backendStatus === "checking" && (
              <span className="admin-status-checking">
                ● Checking...
              </span>
            )}

          </div>

          {/* ADMIN SECURITY */}

          <div className="admin-system-card">

            <div className="admin-system-icon">
              🔐
            </div>

            <div>

              <h3>
                Admin Security
              </h3>

              <p>
                Administrator session is active
              </p>

            </div>

            <span className="admin-status-secure">
              ● Secure
            </span>

          </div>

        </section>

      </main>

    </div>
  );
}

export default AdminDashboard;