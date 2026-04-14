package com.example.ride_service.repository;

import com.example.ride_service.entity.Booking;
import com.example.ride_service.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BookingRepository extends JpaRepository<Booking, UUID> {
    @EntityGraph(attributePaths = {"ride"})
    Optional<Booking> findByRideIdAndPassengerId(UUID rideId, String passengerId);

    @EntityGraph(attributePaths = {"ride"})
    List<Booking> findByPassengerId(String passengerId);

    @EntityGraph(attributePaths = {"ride"})
    List<Booking> findByPassengerIdAndStatus(String passengerId, BookingStatus status);

    @EntityGraph(attributePaths = {"ride"})
    List<Booking> findByRideId(UUID rideId);

    @EntityGraph(attributePaths = {"ride"})
    List<Booking> findByRideDriverId(String driverId);

    @EntityGraph(attributePaths = {"ride"})
    List<Booking> findByRideDriverIdAndStatus(String driverId, BookingStatus status);
}

