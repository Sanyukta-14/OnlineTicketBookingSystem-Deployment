package com.ticketbooking.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ticketbooking.entity.Booking;
import com.ticketbooking.service.BookingService;

@RestController

/*
 * =============================================================
 * BOOKING API
 * =============================================================
 *
 * Both API paths are supported:
 *
 * http://localhost:8080/bookings
 *
 * and
 *
 * http://localhost:8080/api/bookings
 *
 * This allows the frontend to use either API path.
 *
 */
@RequestMapping({
        "/bookings",
        "/api/bookings"
})

/*
 * =============================================================
 * CORS CONFIGURATION
 * =============================================================
 *
 * Frontend:
 *
 * Docker / Vite:
 * http://localhost:3000
 *
 * Vite development server:
 * http://localhost:5173
 *
 */
@CrossOrigin(
        origins = {
                "http://localhost:3000",
                "http://localhost:5173"
        },
        methods = {
                RequestMethod.GET,
                RequestMethod.POST,
                RequestMethod.PUT,
                RequestMethod.DELETE,
                RequestMethod.OPTIONS
        },
        allowedHeaders = "*",
        allowCredentials = "true"
)
public class BookingController {


    // =========================================================
    // SERVICE
    // =========================================================

    private final BookingService bookingService;


    // =========================================================
    // CONSTRUCTOR
    // =========================================================

    public BookingController(
            BookingService bookingService) {

        this.bookingService = bookingService;
    }


    // =========================================================
    // CREATE BOOKING
    // =========================================================
    //
    // POST /bookings
    // POST /api/bookings
    //
    // Example:
    //
    // POST http://localhost:8080/bookings?userId=1&eventId=1
    //
    // Request Body:
    //
    // [
    //     1,
    //     2,
    //     3
    // ]
    //
    // =========================================================

    @PostMapping
    public ResponseEntity<?> createBooking(
            @RequestParam Long userId,
            @RequestParam Long eventId,
            @RequestBody List<Long> seatIds) {

        try {

            // -------------------------------------------------
            // VALIDATE USER ID
            // -------------------------------------------------

            if (userId == null || userId <= 0) {

                return ResponseEntity
                        .badRequest()
                        .body("Valid user ID is required.");
            }


            // -------------------------------------------------
            // VALIDATE EVENT ID
            // -------------------------------------------------

            if (eventId == null || eventId <= 0) {

                return ResponseEntity
                        .badRequest()
                        .body("Valid event ID is required.");
            }


            // -------------------------------------------------
            // VALIDATE SEATS
            // -------------------------------------------------

            if (seatIds == null ||
                    seatIds.isEmpty()) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "At least one seat must be selected."
                        );
            }


            // -------------------------------------------------
            // CREATE BOOKING
            // -------------------------------------------------

            Booking booking =
                    bookingService.createBooking(
                            userId,
                            eventId,
                            seatIds
                    );


            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(booking);


        } catch (RuntimeException error) {

            return ResponseEntity
                    .badRequest()
                    .body(error.getMessage());
        }
    }


    // =========================================================
    // GET ALL BOOKINGS
    // =========================================================
    //
    // GET /bookings
    // GET /api/bookings
    //
    // Used by:
    //
    // Admin Dashboard
    //
    // =========================================================

    @GetMapping
    public ResponseEntity<?> getAllBookings() {

        try {

            List<Booking> bookings =
                    bookingService.getAllBookings();

            return ResponseEntity.ok(bookings);


        } catch (RuntimeException error) {

            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(error.getMessage());
        }
    }


    // =========================================================
    // GET BOOKING BY ID
    // =========================================================
    //
    // GET /bookings/{id}
    // GET /api/bookings/{id}
    //
    // Example:
    //
    // GET http://localhost:8080/bookings/1
    //
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getBookingById(
            @PathVariable Long id) {

        try {

            if (id == null || id <= 0) {

                return ResponseEntity
                        .badRequest()
                        .body("Invalid booking ID.");
            }


            Booking booking =
                    bookingService.getBookingById(id);


            return ResponseEntity.ok(booking);


        } catch (RuntimeException error) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(error.getMessage());
        }
    }


    // =========================================================
    // GET BOOKINGS BY USER
    // =========================================================
    //
    // GET /bookings/user/{userId}
    // GET /api/bookings/user/{userId}
    //
    // Example:
    //
    // GET http://localhost:8080/bookings/user/1
    //
    // =========================================================

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getBookingsByUser(
            @PathVariable Long userId) {

        try {

            if (userId == null || userId <= 0) {

                return ResponseEntity
                        .badRequest()
                        .body("Invalid user ID.");
            }


            List<Booking> bookings =
                    bookingService.getBookingsByUser(
                            userId
                    );


            return ResponseEntity.ok(bookings);


        } catch (RuntimeException error) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(error.getMessage());
        }
    }


    // =========================================================
    // GET BOOKINGS BY EVENT
    // =========================================================
    //
    // GET /bookings/event/{eventId}
    // GET /api/bookings/event/{eventId}
    //
    // Example:
    //
    // GET http://localhost:8080/bookings/event/1
    //
    // =========================================================

    @GetMapping("/event/{eventId}")
    public ResponseEntity<?> getBookingsByEvent(
            @PathVariable Long eventId) {

        try {

            if (eventId == null || eventId <= 0) {

                return ResponseEntity
                        .badRequest()
                        .body("Invalid event ID.");
            }


            List<Booking> bookings =
                    bookingService.getBookingsByEvent(
                            eventId
                    );


            return ResponseEntity.ok(bookings);


        } catch (RuntimeException error) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(error.getMessage());
        }
    }


    // =========================================================
    // CANCEL BOOKING
    // =========================================================
    //
    // PUT /bookings/{id}/cancel
    // PUT /api/bookings/{id}/cancel
    //
    // Example:
    //
    // PUT http://localhost:8080/bookings/1/cancel
    //
    // =========================================================

    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelBooking(
            @PathVariable Long id) {

        try {

            if (id == null || id <= 0) {

                return ResponseEntity
                        .badRequest()
                        .body("Invalid booking ID.");
            }


            Booking cancelledBooking =
                    bookingService.cancelBooking(id);


            return ResponseEntity.ok(
                    cancelledBooking
            );


        } catch (RuntimeException error) {

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(error.getMessage());
        }
    }
}