package com.example.ride_service.controller;

import com.example.ride_service.dto.CarInfoRequest;
import com.example.ride_service.entity.Car;
import com.example.ride_service.entity.Ride;
import com.example.ride_service.service.RideService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/rides")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class RideController {

    private final RideService rideService;

    // ─── Ride CRUD ─────────────────────────────────────────────────────────────

    @PostMapping("/")
    public ResponseEntity<Ride> createRide(@AuthenticationPrincipal Jwt jwt, @RequestBody Ride ride) {
        // Always take driverId from Keycloak token
        ride.setDriverId(jwt.getSubject());
        return ResponseEntity.status(HttpStatus.CREATED).body(rideService.createRide(ride));
    }

    @GetMapping("/")
    public ResponseEntity<List<Ride>> getAllRides() {
        return ResponseEntity.ok(rideService.getAllRides());
    }

    @GetMapping("/my-rides/")
    public ResponseEntity<List<Ride>> getMyRides(@AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(rideService.getRidesByDriver(jwt.getSubject()));
    }

    @GetMapping("/search/")
    public ResponseEntity<List<Ride>> searchRides(
            @RequestParam(required = false) String origin,
            @RequestParam(required = false) String destination,
            @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate departure_date,
            @RequestParam(required = false) Double min_price,
            @RequestParam(required = false) Double max_price,
            @RequestParam(required = false) Integer min_seats,
            @RequestParam(required = false) Boolean instant_booking,
            @RequestParam(required = false) String driverId
    ) {
        java.time.LocalDateTime dateTime = (departure_date != null) ? departure_date.atStartOfDay() : null;
        // Hide rides with 0 seats by default
        Integer effectiveMinSeats = (min_seats == null) ? 1 : min_seats;
        return ResponseEntity.ok(rideService.searchRides(origin, destination, dateTime, min_price, max_price, effectiveMinSeats, instant_booking, driverId));
    }

    @GetMapping("/{id}/")
    public ResponseEntity<Ride> getRideById(@PathVariable("id") UUID id) {
        return rideService.getRideById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/")
    public ResponseEntity<Ride> updateRide(@AuthenticationPrincipal Jwt jwt, @PathVariable("id") UUID id, @RequestBody Ride ride) {
        Ride existing = rideService.getRideById(id).orElseThrow(() -> new RuntimeException("Ride not found"));
        if (!jwt.getSubject().equals(existing.getDriverId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        ride.setDriverId(existing.getDriverId());
        return ResponseEntity.ok(rideService.updateRide(id, ride));
    }

    @DeleteMapping("/{id}/")
    public ResponseEntity<Void> deleteRide(@AuthenticationPrincipal Jwt jwt, @PathVariable("id") UUID id) {
        Ride existing = rideService.getRideById(id).orElseThrow(() -> new RuntimeException("Ride not found"));
        if (!jwt.getSubject().equals(existing.getDriverId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        rideService.deleteRide(id);
        return ResponseEntity.noContent().build();
    }

    // ─── Car Management ─────────────────────────────────────────────────────────

    @PatchMapping("/car/")
    public ResponseEntity<Car> createOrUpdateCar(@AuthenticationPrincipal Jwt jwt, @ModelAttribute CarInfoRequest request) {
        String targetDriverId = jwt.getSubject();

        String carImageUrl = (request.getCar_image() != null) ? request.getCar_image().getOriginalFilename() : null;

        Car car = rideService.saveOrUpdateCar(targetDriverId, request.getMake(), request.getModel(), request.getColor(), request.getYear(), carImageUrl);
        return ResponseEntity.ok(car);
    }

    @GetMapping("/car/")
    public ResponseEntity<Car> getCar(@AuthenticationPrincipal Jwt jwt, @RequestParam(value = "driverId", required = false) String driverId) {
        String target = (driverId != null && !driverId.isBlank()) ? driverId : jwt.getSubject();
        return rideService.getCarByDriverId(target)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
