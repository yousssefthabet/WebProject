package com.example.ride_service.controller;

import com.example.ride_service.dto.BookingCreateRequest;
import com.example.ride_service.dto.BookingResponse;
import com.example.ride_service.entity.Booking;
import com.example.ride_service.entity.BookingStatus;
import com.example.ride_service.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/bookings")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {
    private final BookingService bookingService;

    // List bookings (frontend uses this with params: as=driver|passenger, status=pending, ride=<uuid>)
    @GetMapping("/")
    public ResponseEntity<List<BookingResponse>> list(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(value = "as", required = false) String as,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "ride", required = false) UUID rideId
    ) {
        String sub = jwt.getSubject();
        BookingStatus parsedStatus = parseStatus(status);

        List<Booking> list;
        if (rideId != null) {
            // Passenger: only their booking for this ride; Driver: all bookings for ride (driver-only enforced below)
            list = bookingService.listForRide(rideId);
            boolean isDriverForRide = list.stream().findFirst()
                    .map(b -> sub.equals(b.getRide().getDriverId()))
                    .orElse(false);

            if (!isDriverForRide) {
                list = list.stream().filter(b -> sub.equals(b.getPassengerId())).toList();
            }

            if (parsedStatus != null) {
                list = list.stream().filter(b -> b.getStatus() == parsedStatus).toList();
            }
        } else {
            String who = (as == null || as.isBlank()) ? "passenger" : as.trim().toLowerCase();
            list = "driver".equals(who)
                    ? bookingService.listForDriver(sub, parsedStatus)
                    : bookingService.listForPassenger(sub, parsedStatus);
        }

        return ResponseEntity.ok(list.stream().map(BookingResponse::from).toList());
    }

    @PostMapping("/create/")
    public ResponseEntity<BookingResponse> create(@AuthenticationPrincipal Jwt jwt, @RequestBody BookingCreateRequest req) {
        Booking saved = bookingService.create(
                jwt.getSubject(),
                jwt.getClaimAsString("preferred_username"),
                jwt.getClaimAsString("email"),
                jwt.getClaimAsString("given_name"),
                jwt.getClaimAsString("family_name"),
                req
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(BookingResponse.from(saved));
    }

    @GetMapping("/{id}/")
    public ResponseEntity<BookingResponse> getById(@AuthenticationPrincipal Jwt jwt, @PathVariable("id") UUID id) {
        Booking b = bookingService.getById(id);
        String sub = jwt.getSubject();
        if (!sub.equals(b.getPassengerId()) && !sub.equals(b.getRide().getDriverId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(BookingResponse.from(b));
    }

    @GetMapping("/my-requests/")
    public ResponseEntity<List<BookingResponse>> myRequests(@AuthenticationPrincipal Jwt jwt) {
        List<Booking> list = bookingService.listForPassenger(jwt.getSubject(), null);
        return ResponseEntity.ok(list.stream().map(BookingResponse::from).toList());
    }

    @GetMapping("/ride/{rideId}/")
    public ResponseEntity<List<BookingResponse>> rideBookings(@AuthenticationPrincipal Jwt jwt, @PathVariable("rideId") UUID rideId) {
        List<Booking> list = bookingService.listForRide(rideId);
        boolean isDriverForRide = list.stream().findFirst()
                .map(b -> jwt.getSubject().equals(b.getRide().getDriverId()))
                .orElse(false);
        if (!isDriverForRide) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(list.stream().map(BookingResponse::from).toList());
    }

    @PatchMapping("/{id}/accept/")
    public ResponseEntity<BookingResponse> accept(@AuthenticationPrincipal Jwt jwt, @PathVariable("id") UUID id) {
        Booking b = bookingService.accept(jwt.getSubject(), id);
        return ResponseEntity.ok(BookingResponse.from(b));
    }

    @PatchMapping("/{id}/decline/")
    public ResponseEntity<BookingResponse> decline(@AuthenticationPrincipal Jwt jwt, @PathVariable("id") UUID id) {
        Booking b = bookingService.decline(jwt.getSubject(), id);
        return ResponseEntity.ok(BookingResponse.from(b));
    }

    @DeleteMapping("/{id}/")
    public ResponseEntity<Void> cancel(@AuthenticationPrincipal Jwt jwt, @PathVariable("id") UUID id) {
        bookingService.cancel(jwt.getSubject(), id);
        return ResponseEntity.noContent().build();
    }

    private static BookingStatus parseStatus(String status) {
        if (status == null || status.isBlank()) return null;
        String s = status.trim().toUpperCase();
        return switch (s) {
            case "PENDING" -> BookingStatus.PENDING;
            case "ACCEPTED" -> BookingStatus.ACCEPTED;
            case "DECLINED", "DECLINE", "REFUSED", "REJECTED" -> BookingStatus.DECLINED;
            case "CANCELLED", "CANCELED" -> BookingStatus.CANCELLED;
            default -> null;
        };
    }
}

