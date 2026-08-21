import { useEffect, useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

// =========================================================
// COMPONENTS
// =========================================================

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

// =========================================================
// USER PAGES
// =========================================================

import Home from "./pages/Home";
import Events from "./pages/Events";
import SeatSelection from "./pages/SeatSelection";
import Booking from "./pages/Booking";
import MyBookings from "./pages/MyBookings";
import UserProfile from "./pages/UserProfile";

// =========================================================
// USER / ADMIN MANAGEMENT
// =========================================================

import Users from "./pages/Users";

// =========================================================
// USER AUTH
// =========================================================

import Login from "./pages/Login";
import Register from "./pages/Register";

// =========================================================
// ADMIN PAGES
// =========================================================

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminEvents from "./pages/admin/AdminEvents";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminProfile from "./pages/admin/AdminProfile";

// =========================================================
// STORAGE KEYS
// =========================================================

const USER_STORAGE_KEY = "loggedInUser";
const ADMIN_STORAGE_KEY = "loggedInAdmin";

// =========================================================
// GET LOGGED-IN USER
// =========================================================

function getLoggedInUser() {
  const savedUser = localStorage.getItem(USER_STORAGE_KEY);

  if (!savedUser) {
    return null;
  }

  try {
    const user = JSON.parse(savedUser);

    // -------------------------------------------------------
    // INVALID USER
    // -------------------------------------------------------

    if (!user || !user.id) {
      localStorage.removeItem(USER_STORAGE_KEY);
      return null;
    }

    // -------------------------------------------------------
    // NORMALIZE ROLE
    // -------------------------------------------------------

    const role =
      typeof user.role === "string"
        ? user.role.trim().toUpperCase()
        : "USER";

    // -------------------------------------------------------
    // ADMIN MUST NOT USE USER SESSION
    // -------------------------------------------------------

    if (role === "ADMIN") {
      localStorage.removeItem(USER_STORAGE_KEY);
      return null;
    }

    // -------------------------------------------------------
    // NORMAL USER
    // -------------------------------------------------------

    return {
      ...user,
      role: "USER",
    };
  } catch (error) {
    console.error("Invalid logged-in user:", error);

    localStorage.removeItem(USER_STORAGE_KEY);

    return null;
  }
}

// =========================================================
// GET LOGGED-IN ADMIN
// =========================================================

function getLoggedInAdmin() {
  const savedAdmin =
    localStorage.getItem(ADMIN_STORAGE_KEY);

  if (!savedAdmin) {
    return null;
  }

  try {
    const admin = JSON.parse(savedAdmin);

    // -------------------------------------------------------
    // INVALID ADMIN
    // -------------------------------------------------------

    if (!admin || !admin.id) {
      localStorage.removeItem(ADMIN_STORAGE_KEY);
      return null;
    }

    // -------------------------------------------------------
    // GET ROLE
    // -------------------------------------------------------

    const role =
      typeof admin.role === "string"
        ? admin.role.trim().toUpperCase()
        : "";

    // -------------------------------------------------------
    // ADMIN ROLE REQUIRED
    // -------------------------------------------------------

    if (role !== "ADMIN") {
      localStorage.removeItem(ADMIN_STORAGE_KEY);
      return null;
    }

    // -------------------------------------------------------
    // RETURN ADMIN
    // -------------------------------------------------------

    return {
      ...admin,
      role: "ADMIN",
    };
  } catch (error) {
    console.error(
      "Invalid logged-in admin:",
      error
    );

    localStorage.removeItem(ADMIN_STORAGE_KEY);

    return null;
  }
}

// =========================================================
// APP CONTENT
// =========================================================

function AppContent() {
  const location = useLocation();

  // =======================================================
  // AUTH STATE
  // =======================================================

  const [loggedInUser, setLoggedInUser] =
    useState(() => getLoggedInUser());

  const [loggedInAdmin, setLoggedInAdmin] =
    useState(() => getLoggedInAdmin());

  // =======================================================
  // REFRESH AUTH STATE
  // =======================================================

  useEffect(() => {
    const refreshAuthState = () => {
      const user = getLoggedInUser();
      const admin = getLoggedInAdmin();

      setLoggedInUser(user);
      setLoggedInAdmin(admin);
    };

    // User login/logout
    window.addEventListener(
      "authChange",
      refreshAuthState
    );

    // Admin login/logout
    window.addEventListener(
      "adminAuthChange",
      refreshAuthState
    );

    // Storage changes
    window.addEventListener(
      "storage",
      refreshAuthState
    );

    return () => {
      window.removeEventListener(
        "authChange",
        refreshAuthState
      );

      window.removeEventListener(
        "adminAuthChange",
        refreshAuthState
      );

      window.removeEventListener(
        "storage",
        refreshAuthState
      );
    };
  }, []);

  // =======================================================
  // CURRENT PATH
  // =======================================================

  const currentPath = location.pathname;

  // =======================================================
  // USER AUTH PAGE
  // =======================================================

  const isUserAuthPage =
    currentPath === "/login" ||
    currentPath === "/register";

  // =======================================================
  // ADMIN LOGIN PAGE
  // =======================================================

  const isAdminLoginPage =
    currentPath === "/admin/login";

  // =======================================================
  // ADMIN PAGE
  // =======================================================

  const isAdminPage =
    currentPath === "/admin" ||
    currentPath.startsWith("/admin/");

  // =======================================================
  // SHOW NORMAL NAVBAR
  // =======================================================

  const showNavbar =
    !isUserAuthPage &&
    !isAdminLoginPage &&
    !isAdminPage;

  // =======================================================
  // APPLICATION
  // =======================================================

  return (
    <>
      {/* ===================================================
          USER NAVBAR
      =================================================== */}

      {showNavbar && <Navbar />}

      {/* ===================================================
          ROUTES
      =================================================== */}

      <Routes>

        {/* =================================================
            USER LOGIN
        ================================================= */}

        <Route
          path="/login"
          element={
            loggedInAdmin ? (
              <Navigate
                to="/admin"
                replace
              />
            ) : loggedInUser ? (
              <Navigate
                to="/"
                replace
              />
            ) : (
              <Login />
            )
          }
        />

        {/* =================================================
            USER REGISTER
        ================================================= */}

        <Route
          path="/register"
          element={
            loggedInAdmin ? (
              <Navigate
                to="/admin"
                replace
              />
            ) : loggedInUser ? (
              <Navigate
                to="/"
                replace
              />
            ) : (
              <Register />
            )
          }
        />

        {/* =================================================
            HOME
        ================================================= */}

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />

        {/* =================================================
            EVENTS
        ================================================= */}

        <Route
          path="/events"
          element={
            <ProtectedRoute>
              <Events />
            </ProtectedRoute>
          }
        />

        {/* =================================================
            SEAT SELECTION
        ================================================= */}

        <Route
          path="/events/:eventId/seats"
          element={
            <ProtectedRoute>
              <SeatSelection />
            </ProtectedRoute>
          }
        />

        {/* =================================================
            ALTERNATIVE SEAT ROUTE
        ================================================= */}

        <Route
          path="/seats/:eventId"
          element={
            <ProtectedRoute>
              <SeatSelection />
            </ProtectedRoute>
          }
        />

        {/* =================================================
            BOOKING
        ================================================= */}

        <Route
          path="/booking"
          element={
            <ProtectedRoute>
              <Booking />
            </ProtectedRoute>
          }
        />

        {/* =================================================
            MY BOOKINGS
        ================================================= */}

        <Route
          path="/bookings"
          element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          }
        />

        {/* =================================================
            USER PROFILE
        ================================================= */}

        <Route
          path="/profile/:userId"
          element={
            <ProtectedRoute>
              <UserProfile />
            </ProtectedRoute>
          }
        />

        {/* =================================================
            ADMIN USER MANAGEMENT
        ================================================= */}

        <Route
          path="/users"
          element={
            <AdminRoute>
              <Users />
            </AdminRoute>
          }
        />

        {/* =================================================
            ADMIN VIEW USER
        ================================================= */}

        <Route
          path="/users/:userId"
          element={
            <AdminRoute>
              <UserProfile />
            </AdminRoute>
          }
        />

        {/* =================================================
            ADMIN LOGIN
        ================================================= */}

        <Route
          path="/admin/login"
          element={
            loggedInAdmin ? (
              <Navigate
                to="/admin"
                replace
              />
            ) : loggedInUser ? (
              <Navigate
                to="/"
                replace
              />
            ) : (
              <AdminLogin />
            )
          }
        />

        {/* =================================================
            ADMIN DASHBOARD
        ================================================= */}

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        {/* =================================================
            ADMIN USERS
        ================================================= */}

        <Route
          path="/admin/users"
          element={
            <AdminRoute>
              <AdminUsers />
            </AdminRoute>
          }
        />

        {/* =================================================
            ADMIN EVENTS
        ================================================= */}

        <Route
          path="/admin/events"
          element={
            <AdminRoute>
              <AdminEvents />
            </AdminRoute>
          }
        />

        {/* =================================================
            ADMIN BOOKINGS
        ================================================= */}

        <Route
          path="/admin/bookings"
          element={
            <AdminRoute>
              <AdminBookings />
            </AdminRoute>
          }
        />

        {/* =================================================
            ADMIN PROFILE
            IMPORTANT:
            No :userId is required anymore.
            AdminProfile gets the ID from loggedInAdmin.
        ================================================= */}

        <Route
          path="/admin/profile"
          element={
            <AdminRoute>
              <AdminProfile />
            </AdminRoute>
          }
        />

        {/* =================================================
            OPTIONAL ADMIN PROFILE WITH ID
            This also works if you ever navigate to:

            /admin/profile/5
        ================================================= */}

        <Route
          path="/admin/profile/:userId"
          element={
            <AdminRoute>
              <AdminProfile />
            </AdminRoute>
          }
        />

        {/* =================================================
            UNKNOWN ADMIN ROUTE
        ================================================= */}

        <Route
          path="/admin/*"
          element={
            <AdminRoute>
              <Navigate
                to="/admin"
                replace
              />
            </AdminRoute>
          }
        />

        {/* =================================================
            UNKNOWN NORMAL ROUTE
        ================================================= */}

        <Route
          path="*"
          element={
            loggedInAdmin ? (
              <Navigate
                to="/admin"
                replace
              />
            ) : loggedInUser ? (
              <Navigate
                to="/"
                replace
              />
            ) : (
              <Navigate
                to="/login"
                replace
              />
            )
          }
        />

      </Routes>
    </>
  );
}

// =========================================================
// MAIN APP
// =========================================================

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

// =========================================================
// EXPORT
// =========================================================

export default App;