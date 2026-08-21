package com.ticketbooking.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

import com.ticketbooking.entity.Event;
import com.ticketbooking.service.EventService;

@RestController
@RequestMapping({
        "/events",
        "/api/events"
})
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
public class EventController {

    private final EventService eventService;


    // =========================================================
    // CONSTRUCTOR
    // =========================================================

    public EventController(EventService eventService) {

        this.eventService = eventService;
    }


    // =========================================================
    // CREATE EVENT
    //
    // POST /events
    // POST /api/events
    // =========================================================

    @PostMapping
    public ResponseEntity<?> createEvent(
            @RequestBody Event event) {

        try {

            if (event == null) {

                return ResponseEntity
                        .badRequest()
                        .body("Event information is required.");
            }

            Event createdEvent =
                    eventService.createEvent(event);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(createdEvent);

        } catch (RuntimeException error) {

            return ResponseEntity
                    .badRequest()
                    .body(error.getMessage());
        }
    }


    // =========================================================
    // GET ALL EVENTS
    //
    // GET /events
    // GET /api/events
    // =========================================================

    @GetMapping
    public ResponseEntity<?> getAllEvents() {

        try {

            List<Event> events =
                    eventService.getAllEvents();

            return ResponseEntity.ok(events);

        } catch (RuntimeException error) {

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(error.getMessage());
        }
    }


    // =========================================================
    // GET EVENT BY ID
    //
    // GET /events/{id}
    // GET /api/events/{id}
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getEventById(
            @PathVariable Long id) {

        try {

            if (id == null || id <= 0) {

                return ResponseEntity
                        .badRequest()
                        .body("Invalid event ID.");
            }

            Event event =
                    eventService.getEventById(id);

            return ResponseEntity.ok(event);

        } catch (RuntimeException error) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(error.getMessage());
        }
    }


    // =========================================================
    // UPDATE EVENT
    //
    // PUT /events/{id}
    // PUT /api/events/{id}
    // =========================================================

    @PutMapping("/{id}")
    public ResponseEntity<?> updateEvent(
            @PathVariable Long id,
            @RequestBody Event event) {

        try {

            if (id == null || id <= 0) {

                return ResponseEntity
                        .badRequest()
                        .body("Invalid event ID.");
            }

            if (event == null) {

                return ResponseEntity
                        .badRequest()
                        .body("Event information is required.");
            }

            Event updatedEvent =
                    eventService.updateEvent(
                            id,
                            event
                    );

            return ResponseEntity.ok(updatedEvent);

        } catch (RuntimeException error) {

            String message =
                    error.getMessage();

            if (message != null &&
                    message.toLowerCase()
                            .contains("not found")) {

                return ResponseEntity
                        .status(HttpStatus.NOT_FOUND)
                        .body(message);
            }

            return ResponseEntity
                    .badRequest()
                    .body(message);
        }
    }


    // =========================================================
    // DELETE EVENT
    //
    // DELETE /events/{id}
    // DELETE /api/events/{id}
    // =========================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteEvent(
            @PathVariable Long id) {

        try {

            if (id == null || id <= 0) {

                return ResponseEntity
                        .badRequest()
                        .body("Invalid event ID.");
            }

            eventService.deleteEvent(id);

            return ResponseEntity.ok(
                    "Event deleted successfully."
            );

        } catch (RuntimeException error) {

            String message =
                    error.getMessage();

            if (message != null &&
                    message.toLowerCase()
                            .contains("not found")) {

                return ResponseEntity
                        .status(HttpStatus.NOT_FOUND)
                        .body(message);
            }

            return ResponseEntity
                    .badRequest()
                    .body(message);
        }
    }
}