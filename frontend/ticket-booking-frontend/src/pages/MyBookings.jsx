import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/MyBookings.css";

// =========================================================
// BACKEND API
// =========================================================

const API_BASE_URL = "http://localhost:8081";

// =========================================================
// COMPONENT
// =========================================================

function MyBookings() {
  const navigate = useNavigate();

  // =========================================================
  // STATE
  // =========================================================

  const [bookings, setBookings] = useState([]);
  const [loggedInUser, setLoggedInUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  // =========================================================
  // LOAD BOOKINGS
  // =========================================================

  useEffect(() => {
    let cancelled = false;

    const loadBookings = async () => {
      try {
        setLoading(true);
        setError("");

        // -----------------------------------------------------
        // GET LOGGED-IN USER
        // -----------------------------------------------------

        const savedUser =
          localStorage.getItem("loggedInUser");

        if (!savedUser) {
          if (!cancelled) {
            setLoggedInUser(null);
            setBookings([]);
            setError(
              "Please login to view your bookings."
            );
            setLoading(false);
          }

          return;
        }

        let user;

        try {
          user = JSON.parse(savedUser);
        } catch (parseError) {
          console.error(
            "Invalid logged-in user:",
            parseError
          );

          localStorage.removeItem(
            "loggedInUser"
          );

          if (!cancelled) {
            setLoggedInUser(null);
            setBookings([]);
            setError(
              "Your login session is invalid. Please login again."
            );
            setLoading(false);
          }

          return;
        }

        // -----------------------------------------------------
        // VALIDATE USER
        // -----------------------------------------------------

        if (!user?.id) {
          localStorage.removeItem(
            "loggedInUser"
          );

          if (!cancelled) {
            setLoggedInUser(null);
            setBookings([]);
            setError(
              "Please login to view your bookings."
            );
            setLoading(false);
          }

          return;
        }

        // -----------------------------------------------------
        // SAVE USER
        // -----------------------------------------------------

        if (!cancelled) {
          setLoggedInUser(user);
        }

        // -----------------------------------------------------
        // GET BOOKINGS
        // -----------------------------------------------------

        const response = await axios.get(
          `${API_BASE_URL}/bookings/user/${user.id}`,
          {
            headers: {
              "Content-Type":
                "application/json",
            },
          }
        );

        // -----------------------------------------------------
        // VALIDATE RESPONSE
        // -----------------------------------------------------

        const data =
          Array.isArray(response.data)
            ? response.data
            : [];

        if (!cancelled) {
          setBookings(data);
        }

      } catch (err) {
        console.error(
          "Error loading bookings:",
          err
        );

        if (!cancelled) {
          let errorMessage =
            "Unable to load your bookings.";

          // ---------------------------------------------------
          // BACKEND RESPONSE
          // ---------------------------------------------------

          if (err.response) {
            const status =
              err.response.status;

            const data =
              err.response.data;

            if (
              data &&
              typeof data === "object"
            ) {
              if (data.message) {
                errorMessage =
                  data.message;
              } else if (data.error) {
                errorMessage =
                  data.error;
              } else if (data.detail) {
                errorMessage =
                  data.detail;
              }
            } else if (
              typeof data === "string" &&
              data.trim()
            ) {
              errorMessage = data;
            }

            // -------------------------------------------------
            // STATUS MESSAGES
            // -------------------------------------------------

            if (status === 401) {
              errorMessage =
                "Your session has expired. Please login again.";
            }

            if (status === 403) {
              errorMessage =
                "You are not authorized to view these bookings.";
            }

            if (status === 404) {
              errorMessage =
                "Bookings could not be found.";
            }

            if (status === 500) {
              errorMessage =
                "Server error. Please try again later.";
            }
          }

          // ---------------------------------------------------
          // BACKEND NOT AVAILABLE
          // ---------------------------------------------------

          else if (err.request) {
            errorMessage =
              "Unable to connect to the backend server. " +
              "Please make sure Spring Boot is running on port 8081.";
          }

          // ---------------------------------------------------
          // OTHER ERROR
          // ---------------------------------------------------

          else {
            errorMessage =
              "Something went wrong. Please try again.";
          }

          setError(errorMessage);
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadBookings();

    return () => {
      cancelled = true;
    };
  }, []);

  // =========================================================
  // AUTH CHANGE
  // =========================================================

  useEffect(() => {
    const handleAuthChange = () => {
      window.location.reload();
    };

    window.addEventListener(
      "authChange",
      handleAuthChange
    );

    return () => {
      window.removeEventListener(
        "authChange",
        handleAuthChange
      );
    };
  }, []);

  // =========================================================
  // CANCEL BOOKING
  // =========================================================

  const cancelBooking = async (bookingId) => {
    if (!bookingId) {
      setError(
        "Invalid booking selected."
      );

      return;
    }

    // -------------------------------------------------------
    // CONFIRM
    // -------------------------------------------------------

    const confirmCancel =
      window.confirm(
        "Are you sure you want to cancel this booking?"
      );

    if (!confirmCancel) {
      return;
    }

    try {
      setCancellingId(bookingId);
      setError("");

      // -----------------------------------------------------
      // CANCEL REQUEST
      // -----------------------------------------------------

      await axios.put(
        `${API_BASE_URL}/bookings/${bookingId}/cancel`,
        {},
        {
          headers: {
            "Content-Type":
              "application/json",
          },
        }
      );

      // -----------------------------------------------------
      // UPDATE BOOKING LOCALLY
      // -----------------------------------------------------

      setBookings(
        (currentBookings) =>
          currentBookings.map(
            (booking) => {
              if (
                Number(booking.id) ===
                Number(bookingId)
              ) {
                return {
                  ...booking,
                  status: "CANCELLED",
                };
              }

              return booking;
            }
          )
      );

    } catch (err) {
      console.error(
        "Cancellation error:",
        err
      );

      let errorMessage =
        "Unable to cancel booking.";

      // -----------------------------------------------------
      // BACKEND ERROR
      // -----------------------------------------------------

      if (err.response) {
        const data =
          err.response.data;

        if (
          data &&
          typeof data === "object"
        ) {
          if (data.message) {
            errorMessage =
              data.message;
          } else if (data.error) {
            errorMessage =
              data.error;
          }
        } else if (
          typeof data === "string" &&
          data.trim()
        ) {
          errorMessage = data;
        }
      }

      // -----------------------------------------------------
      // CONNECTION ERROR
      // -----------------------------------------------------

      else if (err.request) {
        errorMessage =
          "Unable to connect to the backend server. " +
          "Please make sure Spring Boot is running on port 8081.";
      }

      setError(errorMessage);

    } finally {
      setCancellingId(null);
    }
  };

  // =========================================================
  // FORMAT BOOKING DATE
  // =========================================================

  const formatDate = (date) => {
    if (!date) {
      return "N/A";
    }

    try {
      const parsedDate =
        new Date(date);

      if (
        Number.isNaN(
          parsedDate.getTime()
        )
      ) {
        return date;
      }

      return parsedDate.toLocaleString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }
      );

    } catch {
      return date;
    }
  };

  // =========================================================
  // FORMAT EVENT DATE
  // =========================================================

  const formatEventDate = (date) => {
    if (!date) {
      return "Date not available";
    }

    try {
      const parsedDate =
        new Date(
          String(date).includes("T")
            ? date
            : `${date}T00:00:00`
        );

      if (
        Number.isNaN(
          parsedDate.getTime()
        )
      ) {
        return date;
      }

      return parsedDate.toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }
      );

    } catch {
      return date;
    }
  };

  // =========================================================
  // FORMAT EVENT TIME
  // =========================================================

  const formatEventTime = (time) => {
    if (!time) {
      return "Time not available";
    }

    try {
      const parts =
        String(time).split(":");

      const hours =
        Number(parts[0]);

      const minutes =
        Number(parts[1] || 0);

      if (
        Number.isNaN(hours) ||
        Number.isNaN(minutes)
      ) {
        return time;
      }

      const date =
        new Date();

      date.setHours(
        hours,
        minutes,
        0,
        0
      );

      return date.toLocaleTimeString(
        "en-IN",
        {
          hour: "2-digit",
          minute: "2-digit",
        }
      );

    } catch {
      return time;
    }
  };

  // =========================================================
  // FORMAT CURRENCY
  // =========================================================

  const formatCurrency = (amount) => {
    return Number(
      amount || 0
    ).toLocaleString(
      "en-IN",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );
  };

  // =========================================================
  // GET BOOKING STATUS
  // =========================================================

  const getBookingStatus = (status) => {
    return String(
      status || "UNKNOWN"
    )
      .trim()
      .toUpperCase();
  };

  // =========================================================
  // LOADING SCREEN
  // =========================================================

  if (loading) {
    return (
      <div className="my-bookings-page-message">

        <div className="my-bookings-loader"></div>

        <h2>
          Loading your bookings...
        </h2>

        <p>
          Please wait while we fetch your tickets.
        </p>

      </div>
    );
  }

  // =========================================================
  // LOGIN REQUIRED
  // =========================================================

  if (!loggedInUser) {
    return (
      <div className="my-bookings-page-message">

        <div className="my-bookings-error-icon">
          🔐
        </div>

        <h2>
          Login Required
        </h2>

        <p>
          Please login to view and manage your bookings.
        </p>

        <button
          type="button"
          className="my-bookings-primary-button"
          onClick={() =>
            navigate("/login")
          }
        >
          Login
        </button>

        <button
          type="button"
          className="my-bookings-secondary-button"
          onClick={() =>
            navigate("/events")
          }
        >
          Browse Events
        </button>

      </div>
    );
  }

  // =========================================================
  // ERROR WITH NO BOOKINGS
  // =========================================================

  if (
    error &&
    bookings.length === 0
  ) {
    return (
      <div className="my-bookings-page-message">

        <div className="my-bookings-error-icon">
          ⚠️
        </div>

        <h2>
          Something went wrong
        </h2>

        <p>
          {error}
        </p>

        <button
          type="button"
          className="my-bookings-primary-button"
          onClick={() =>
            window.location.reload()
          }
        >
          Try Again
        </button>

        <button
          type="button"
          className="my-bookings-secondary-button"
          onClick={() =>
            navigate("/events")
          }
        >
          Browse Events
        </button>

      </div>
    );
  }

  // =========================================================
  // STATISTICS
  // =========================================================

  const totalBookings =
    bookings.length;

  const confirmedBookings =
    bookings.filter(
      (booking) =>
        getBookingStatus(
          booking.status
        ) === "CONFIRMED"
    ).length;

  const cancelledBookings =
    bookings.filter(
      (booking) =>
        getBookingStatus(
          booking.status
        ) === "CANCELLED"
    ).length;

  const totalSpent =
    bookings
      .filter(
        (booking) =>
          getBookingStatus(
            booking.status
          ) !== "CANCELLED"
      )
      .reduce(
        (total, booking) =>
          total +
          Number(
            booking.totalAmount || 0
          ),
        0
      );

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <div className="my-bookings-page">

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="my-bookings-hero">

        <div className="my-bookings-hero-content">

          <span className="my-bookings-eyebrow">
            🎟️ TICKETBOOK
          </span>

          <h1>
            My Bookings
          </h1>

          <p>
            View and manage all your ticket bookings
            in one place.
          </p>

        </div>

      </section>


      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main className="my-bookings-content">

        {/* ===================================================
            ERROR
        =================================================== */}

        {error &&
          bookings.length > 0 && (
            <div className="my-bookings-error">

              <span>
                ⚠️
              </span>

              <p>
                {error}
              </p>

            </div>
          )}


        {/* ===================================================
            SUMMARY
        =================================================== */}

        <section className="my-bookings-summary">

          {/* TOTAL BOOKINGS */}

          <div className="summary-card">

            <div className="summary-icon purple">
              🎟️
            </div>

            <div className="summary-content">

              <span>
                Total Bookings
              </span>

              <strong>
                {totalBookings}
              </strong>

            </div>

          </div>


          {/* CONFIRMED */}

          <div className="summary-card">

            <div className="summary-icon green">
              ✓
            </div>

            <div className="summary-content">

              <span>
                Confirmed
              </span>

              <strong>
                {confirmedBookings}
              </strong>

            </div>

          </div>


          {/* CANCELLED */}

          <div className="summary-card">

            <div className="summary-icon red">
              ×
            </div>

            <div className="summary-content">

              <span>
                Cancelled
              </span>

              <strong>
                {cancelledBookings}
              </strong>

            </div>

          </div>


          {/* TOTAL SPENT */}

          <div className="summary-card">

            <div className="summary-icon blue">
              ₹
            </div>

            <div className="summary-content">

              <span>
                Total Spent
              </span>

              <strong>
                ₹{formatCurrency(totalSpent)}
              </strong>

            </div>

          </div>

        </section>


        {/* ===================================================
            NO BOOKINGS
        =================================================== */}

        {bookings.length === 0 ? (

          <section className="my-bookings-empty">

            <div className="empty-icon">
              🎟️
            </div>

            <h2>
              No Bookings Yet
            </h2>

            <p>
              You haven't booked any tickets yet.
              Explore our events and find something
              exciting to experience.
            </p>

            <button
              type="button"
              className="browse-events-button"
              onClick={() =>
                navigate("/events")
              }
            >
              Explore Events →
            </button>

          </section>

        ) : (

          /* =================================================
             BOOKING HISTORY
          ================================================= */

          <section className="booking-history">

            <div className="booking-history-header">

              <div>

                <span>
                  YOUR TICKETS
                </span>

                <h2>
                  Booking History
                </h2>

              </div>

              <span className="booking-count">

                {totalBookings}{" "}

                {totalBookings === 1
                  ? "Booking"
                  : "Bookings"}

              </span>

            </div>


            {/* =================================================
                BOOKING LIST
            ================================================= */}

            <div className="booking-list">

              {bookings.map(
                (booking) => {

                  const event =
                    booking.event || {};

                  const user =
                    booking.user || {};

                  const seats =
                    Array.isArray(
                      booking.seats
                    )
                      ? booking.seats
                      : [];

                  const status =
                    getBookingStatus(
                      booking.status
                    );

                  const isConfirmed =
                    status ===
                    "CONFIRMED";

                  const isCancelled =
                    status ===
                    "CANCELLED";

                  const isCancelling =
                    Number(
                      cancellingId
                    ) ===
                    Number(
                      booking.id
                    );

                  return (
                    <article
                      key={booking.id}
                      className={
                        `my-booking-card ${
                          isCancelled
                            ? "cancelled"
                            : ""
                        }`
                      }
                    >

                      {/* =======================================
                          BOOKING HEADER
                      ======================================= */}

                      <div className="my-booking-header">

                        <div className="my-booking-event-title">

                          <div className="event-icon">

                            {event.category
                              ?.toLowerCase()
                              .includes(
                                "concert"
                              )
                              ? "🎵"
                              : event.category
                                  ?.toLowerCase()
                                  .includes(
                                    "sport"
                                  )
                              ? "🏆"
                              : event.category
                                  ?.toLowerCase()
                                  .includes(
                                    "theatre"
                                  )
                              ? "🎭"
                              : "🎬"}

                          </div>

                          <div>

                            <span>
                              BOOKING #
                              {booking.id}
                            </span>

                            <h2>
                              {event.name ||
                                "Event"}
                            </h2>

                          </div>

                        </div>


                        {/* STATUS */}

                        <span
                          className={
                            `booking-status ${
                              isConfirmed
                                ? "confirmed"
                                : isCancelled
                                ? "cancelled"
                                : "unknown"
                            }`
                          }
                        >

                          <span className="status-dot"></span>

                          {status}

                        </span>

                      </div>


                      {/* =======================================
                          DIVIDER
                      ======================================= */}

                      <div className="booking-card-divider"></div>


                      {/* =======================================
                          EVENT DETAILS
                      ======================================= */}

                      <div className="event-details-grid">

                        {/* DATE */}

                        <div className="event-detail">

                          <span>
                            📅
                          </span>

                          <div>

                            <small>
                              DATE
                            </small>

                            <strong>
                              {formatEventDate(
                                event.date
                              )}
                            </strong>

                          </div>

                        </div>


                        {/* TIME */}

                        <div className="event-detail">

                          <span>
                            🕐
                          </span>

                          <div>

                            <small>
                              TIME
                            </small>

                            <strong>
                              {formatEventTime(
                                event.time
                              )}
                            </strong>

                          </div>

                        </div>


                        {/* VENUE */}

                        <div className="event-detail">

                          <span>
                            📍
                          </span>

                          <div>

                            <small>
                              VENUE
                            </small>

                            <strong>
                              {event.venue ||
                                "Venue unavailable"}
                            </strong>

                          </div>

                        </div>


                        {/* CATEGORY */}

                        <div className="event-detail">

                          <span>
                            🎭
                          </span>

                          <div>

                            <small>
                              CATEGORY
                            </small>

                            <strong>
                              {event.category ||
                                "Event"}
                            </strong>

                          </div>

                        </div>

                      </div>


                      {/* =======================================
                          SELECTED SEATS
                      ======================================= */}

                      <div className="selected-seats-area">

                        <div className="selected-seats-header">

                          <div>

                            <span>
                              💺
                            </span>

                            <strong>
                              Selected Seats
                            </strong>

                          </div>

                          <small>

                            {seats.length}{" "}

                            {seats.length ===
                            1
                              ? "seat"
                              : "seats"}

                          </small>

                        </div>


                        {seats.length >
                        0 ? (

                          <div className="booking-seat-list">

                            {seats.map(
                              (
                                seat,
                                index
                              ) => (

                                <span
                                  key={
                                    seat.id ??
                                    `seat-${index}`
                                  }
                                  className="booking-seat"
                                >

                                  💺{" "}

                                  {seat.seatNumber ||
                                    `Seat ${seat.id}`}

                                </span>

                              )
                            )}

                          </div>

                        ) : (

                          <p className="no-seats">
                            No seats available.
                          </p>

                        )}

                      </div>


                      {/* =======================================
                          BOOKING FOOTER
                      ======================================= */}

                      <div className="my-booking-footer">

                        <div className="booking-meta">

                          {/* BOOKED BY */}

                          <div>

                            <small>
                              BOOKED BY
                            </small>

                            <strong>
                              👤{" "}

                              {user.name ||
                                loggedInUser?.name ||
                                "N/A"}
                            </strong>

                          </div>


                          {/* BOOKING DATE */}

                          <div>

                            <small>
                              BOOKING DATE
                            </small>

                            <strong>
                              {formatDate(
                                booking.bookingDate
                              )}
                            </strong>

                          </div>

                        </div>


                        {/* TOTAL */}

                        <div className="booking-price">

                          <small>
                            TOTAL AMOUNT
                          </small>

                          <strong>
                            ₹
                            {formatCurrency(
                              booking.totalAmount
                            )}
                          </strong>

                        </div>

                      </div>


                      {/* =======================================
                          CANCEL
                      ======================================= */}

                      {isConfirmed && (

                        <div className="booking-actions">

                          <button
                            type="button"
                            className="cancel-booking-button"
                            onClick={() =>
                              cancelBooking(
                                booking.id
                              )
                            }
                            disabled={
                              isCancelling
                            }
                          >

                            {isCancelling
                              ? "Cancelling..."
                              : "Cancel Booking"}

                          </button>

                        </div>

                      )}


                      {/* =======================================
                          CANCELLED
                      ======================================= */}

                      {isCancelled && (

                        <div className="cancelled-message">

                          <span>
                            ✓
                          </span>

                          <p>
                            This booking has been
                            cancelled.
                          </p>

                        </div>

                      )}

                    </article>
                  );
                }
              )}

            </div>

          </section>

        )}

      </main>

    </div>
  );
}

export default MyBookings;