package com.ticketbooking.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

import com.ticketbooking.entity.Seat;
import com.ticketbooking.service.SeatService;

@RestController
@RequestMapping("/seats")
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
        allowedHeaders = "*"
)
public class SeatController {

    private final SeatService seatService;


    // =========================================================
    // CONSTRUCTOR
    // =========================================================

    public SeatController(SeatService seatService) {

        this.seatService = seatService;
    }


    // =========================================================
    // GET SEATS FOR EVENT
    //
    // GET /seats/event/{eventId}
    //
    // Example:
    //
    // http://localhost:8080/seats/event/1
    //
    // =========================================================

    @GetMapping("/event/{eventId}")
    public ResponseEntity<?> getSeatsByEvent(
            @PathVariable Long eventId) {

        try {

            if (eventId == null || eventId <= 0) {

                return ResponseEntity
                        .badRequest()
                        .body("Invalid event ID.");
            }

            List<Seat> seats =
                    seatService.getSeatsByEvent(eventId);

            return ResponseEntity.ok(seats);

        } catch (RuntimeException error) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(
                            error.getMessage() != null
                                    ? error.getMessage()
                                    : "Unable to load seats."
                    );
        }
    }


    // =========================================================
    // GET SEAT BY ID
    //
    // GET /seats/{id}
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getSeatById(
            @PathVariable Long id) {

        try {

            if (id == null || id <= 0) {

                return ResponseEntity
                        .badRequest()
                        .body("Invalid seat ID.");
            }

            Seat seat =
                    seatService.getSeatById(id);

            return ResponseEntity.ok(seat);

        } catch (RuntimeException error) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(
                            error.getMessage() != null
                                    ? error.getMessage()
                                    : "Seat not found."
                    );
        }
    }


    // =========================================================
    // GENERATE SEATS FOR EVENT
    //
    // POST /seats/generate/{eventId}
    //
    // Example:
    //
    // http://localhost:8080/seats/generate/1
    //
    // =========================================================

    @PostMapping("/generate/{eventId}")
    public ResponseEntity<?> generateSeats(
            @PathVariable Long eventId) {

        try {

            if (eventId == null || eventId <= 0) {

                return ResponseEntity
                        .badRequest()
                        .body("Invalid event ID.");
            }

            List<Seat> seats =
                    seatService.generateSeatsForEvent(
                            eventId
                    );

            return ResponseEntity.ok(seats);

        } catch (RuntimeException error) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            error.getMessage() != null
                                    ? error.getMessage()
                                    : "Unable to generate seats."
                    );
        }
    }


    // =========================================================
    // BOOK SEATS
    //
    // POST /seats/book
    //
    // Request body:
    //
    // [
    //     1,
    //     2,
    //     3
    // ]
    //
    // =========================================================

    @PostMapping("/book")
    public ResponseEntity<?> bookSeats(
            @RequestBody List<Long> seatIds) {

        try {

            if (seatIds == null || seatIds.isEmpty()) {

                return ResponseEntity
                        .badRequest()
                        .body("No seats selected.");
            }

            seatService.bookSeats(seatIds);

            return ResponseEntity.ok(
                    "Seats booked successfully."
            );

        } catch (RuntimeException error) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            error.getMessage() != null
                                    ? error.getMessage()
                                    : "Unable to book seats."
                    );
        }
    }


    // =========================================================
    // RELEASE SEATS
    //
    // POST /seats/release
    //
    // Request body:
    //
    // [
    //     1,
    //     2,
    //     3
    // ]
    //
    // =========================================================

    @PostMapping("/release")
    public ResponseEntity<?> releaseSeats(
            @RequestBody List<Long> seatIds) {

        try {

            if (seatIds == null || seatIds.isEmpty()) {

                return ResponseEntity.ok(
                        "No seats to release."
                );
            }

            seatService.releaseSeats(seatIds);

            return ResponseEntity.ok(
                    "Seats released successfully."
            );

        } catch (RuntimeException error) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            error.getMessage() != null
                                    ? error.getMessage()
                                    : "Unable to release seats."
                    );
        }
    }


    // =========================================================
    // DELETE ALL SEATS FOR EVENT
    //
    // DELETE /seats/event/{eventId}
    //
    // Example:
    //
    // http://localhost:8080/seats/event/1
    //
    // =========================================================

    @DeleteMapping("/event/{eventId}")
    public ResponseEntity<?> deleteSeatsForEvent(
            @PathVariable Long eventId) {

        try {

            if (eventId == null || eventId <= 0) {

                return ResponseEntity
                        .badRequest()
                        .body("Invalid event ID.");
            }

            seatService.deleteSeatsForEvent(eventId);

            return ResponseEntity.ok(
                    "Seats deleted successfully."
            );

        } catch (RuntimeException error) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            error.getMessage() != null
                                    ? error.getMessage()
                                    : "Unable to delete seats."
                    );
        }
    }
}