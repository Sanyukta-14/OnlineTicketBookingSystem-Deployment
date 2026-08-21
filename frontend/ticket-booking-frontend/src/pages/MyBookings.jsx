import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/MyBookings.css";

function MyBookings() {
  const navigate = useNavigate();

  // =========================================================
  // STATE
  // =========================================================

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  // =========================================================
  // GET LOGGED-IN USER
  // =========================================================

  const getLoggedInUser = () => {
    const savedUser = localStorage.getItem("loggedInUser");

    if (!savedUser) {
      return null;
    }

    try {
      return JSON.parse(savedUser);
    } catch (error) {
      console.error(
        "Unable to read logged-in user:",
        error
      );

      localStorage.removeItem("loggedInUser");

      return null;
    }
  };

  const loggedInUser = getLoggedInUser();
  const userId = loggedInUser?.id;

  // =========================================================
  // ERROR MESSAGE HELPER
  // IMPORTANT:
  // This MUST be declared before useEffect because
  // fetchBookings() uses it.
  // =========================================================

  const getErrorMessage = (err) => {
    if (err.response?.data) {
      if (typeof err.response.data === "string") {
        return err.response.data;
      }

      if (err.response.data?.message) {
        return err.response.data.message;
      }

      if (err.response.data?.error) {
        return err.response.data.error;
      }
    }

    if (err.request) {
      return "Unable to connect to the backend server. Please make sure Spring Boot is running.";
    }

    return "Unable to load your bookings.";
  };

  // =========================================================
  // LOAD BOOKINGS
  // =========================================================

  useEffect(() => {
    let cancelled = false;

    const fetchBookings = async () => {
      try {
        setLoading(true);
        setError("");

        // -----------------------------------------------------
        // CHECK LOGIN
        // -----------------------------------------------------

        if (!userId) {
          if (!cancelled) {
            setError(
              "Please login to view your bookings."
            );

            setLoading(false);
          }

          return;
        }

        // -----------------------------------------------------
        // GET BOOKINGS
        // -----------------------------------------------------

        const response = await axios.get(
          `http://localhost:8080/bookings/user/${userId}`
        );

        const data = Array.isArray(response.data)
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
          setError(
            getErrorMessage(err)
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchBookings();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  // =========================================================
  // CANCEL BOOKING
  // =========================================================

  const cancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) {
      return;
    }

    try {
      setCancellingId(bookingId);
      setError("");

      // -----------------------------------------------------
      // CANCEL BOOKING
      // -----------------------------------------------------

      await axios.put(
        `http://localhost:8080/bookings/${bookingId}/cancel`
      );

      // -----------------------------------------------------
      // UPDATE LOCAL BOOKING STATUS
      // -----------------------------------------------------

      setBookings((currentBookings) =>
        currentBookings.map((booking) => {
          if (booking.id === bookingId) {
            return {
              ...booking,
              status: "CANCELLED",
            };
          }

          return booking;
        })
      );

      console.log(
        `Booking ${bookingId} cancelled successfully.`
      );
    } catch (err) {
      console.error(
        "Cancellation error:",
        err
      );

      setError(
        getErrorMessage(err)
      );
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
      const parsedDate = new Date(date);

      if (Number.isNaN(parsedDate.getTime())) {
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
      const parsedDate = new Date(date);

      if (Number.isNaN(parsedDate.getTime())) {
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
  // ERROR WITH NO BOOKINGS
  // =========================================================

  if (error && bookings.length === 0) {
    return (
      <div className="my-bookings-page-message">

        <div className="my-bookings-error-icon">
          ⚠️
        </div>

        <h2>
          {error}
        </h2>

        {!userId && (
          <button
            type="button"
            className="my-bookings-primary-button"
            onClick={() => navigate("/login")}
          >
            Login
          </button>
        )}

        {userId && (
          <button
            type="button"
            className="my-bookings-secondary-button"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        )}

      </div>
    );
  }

  // =========================================================
  // STATISTICS
  // =========================================================

  const totalBookings = bookings.length;

  const confirmedBookings = bookings.filter(
    (booking) =>
      booking.status === "CONFIRMED"
  ).length;

  const cancelledBookings = bookings.filter(
    (booking) =>
      booking.status === "CANCELLED"
  ).length;

  const totalSpent = bookings
    .filter(
      (booking) =>
        booking.status !== "CANCELLED"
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
            ERROR MESSAGE
        =================================================== */}

        {error && bookings.length > 0 && (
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
            SUMMARY CARDS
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
                ₹{totalSpent.toFixed(2)}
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

            {/* =================================================
                HISTORY HEADER
            ================================================= */}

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

              {bookings.map((booking) => {

                // ------------------------------------------------
                // BOOKING DATA
                // ------------------------------------------------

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

                // ------------------------------------------------
                // BOOKING STATUS
                // ------------------------------------------------

                const isConfirmed =
                  booking.status ===
                  "CONFIRMED";

                const isCancelled =
                  booking.status ===
                  "CANCELLED";

                const isCancelling =
                  cancellingId ===
                  booking.id;

                // ------------------------------------------------
                // CARD
                // ------------------------------------------------

                return (
                  <article
                    key={booking.id}
                    className={`my-booking-card ${
                      isCancelled
                        ? "cancelled"
                        : ""
                    }`}
                  >

                    {/* =========================================
                        BOOKING HEADER
                    ========================================= */}

                    <div className="my-booking-header">

                      <div className="my-booking-event-title">

                        <div className="event-icon">
                          🎬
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
                        className={`booking-status ${
                          isConfirmed
                            ? "confirmed"
                            : isCancelled
                            ? "cancelled"
                            : "unknown"
                        }`}
                      >

                        <span className="status-dot"></span>

                        {booking.status ||
                          "UNKNOWN"}

                      </span>

                    </div>


                    {/* =========================================
                        DIVIDER
                    ========================================= */}

                    <div className="booking-card-divider"></div>


                    {/* =========================================
                        EVENT DETAILS
                    ========================================= */}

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
                            {event.time ||
                              "N/A"}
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
                              "N/A"}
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


                    {/* =========================================
                        SELECTED SEATS
                    ========================================= */}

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

                          {seats.length === 1
                            ? "seat"
                            : "seats"}

                        </small>

                      </div>


                      {seats.length > 0 ? (

                        <div className="booking-seat-list">

                          {seats.map(
                            (seat) => (

                              <span
                                key={seat.id}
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


                    {/* =========================================
                        BOOKING FOOTER
                    ========================================= */}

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
                          {Number(
                            booking.totalAmount ||
                              0
                          ).toFixed(2)}
                        </strong>

                      </div>

                    </div>


                    {/* =========================================
                        CANCEL BUTTON
                    ========================================= */}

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


                    {/* =========================================
                        CANCELLED MESSAGE
                    ========================================= */}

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
              })}

            </div>

          </section>
        )}

      </main>

    </div>
  );
}

export default MyBookings;