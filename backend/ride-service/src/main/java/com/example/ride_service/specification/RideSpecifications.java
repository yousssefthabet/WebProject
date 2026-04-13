package com.example.ride_service.specification;

import com.example.ride_service.entity.Ride;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDateTime;
import java.util.UUID;

public class RideSpecifications {

    public static Specification<Ride> hasOrigin(String origin) {
        return (root, query, cb) -> origin == null || origin.isEmpty() ? null : 
               cb.like(cb.lower(root.get("origin")), "%" + origin.toLowerCase() + "%");
    }

    public static Specification<Ride> hasDestination(String destination) {
        return (root, query, cb) -> destination == null || destination.isEmpty() ? null : 
               cb.like(cb.lower(root.get("destination")), "%" + destination.toLowerCase() + "%");
    }

    public static Specification<Ride> hasDepartureDate(LocalDateTime date) {
        return (root, query, cb) -> date == null ? null : 
               cb.greaterThanOrEqualTo(root.get("departureTime"), date);
    }

    public static Specification<Ride> hasMinPrice(Double minPrice) {
        return (root, query, cb) -> minPrice == null ? null : 
               cb.greaterThanOrEqualTo(root.get("price"), minPrice);
    }

    public static Specification<Ride> hasMaxPrice(Double maxPrice) {
        return (root, query, cb) -> maxPrice == null ? null : 
               cb.lessThanOrEqualTo(root.get("price"), maxPrice);
    }

    public static Specification<Ride> hasMinSeats(Integer minSeats) {
        return (root, query, cb) -> minSeats == null ? null : 
               cb.greaterThanOrEqualTo(root.get("seatsAvailable"), minSeats);
    }

    // Hide rides with 0 (or null) available seats
    public static Specification<Ride> hasAvailableSeats() {
        return (root, query, cb) -> cb.greaterThan(cb.coalesce(root.get("seatsAvailable"), 0), 0);
    }

    public static Specification<Ride> isInstantBooking(Boolean instantBooking) {
        return (root, query, cb) -> instantBooking == null ? null : 
               cb.equal(root.get("instantBooking"), instantBooking);
    }

    public static Specification<Ride> hasDriverId(String driverId) {
        return (root, query, cb) -> driverId == null || driverId.isBlank() ? null :
               cb.equal(root.get("driverId"), driverId);
    }
}
