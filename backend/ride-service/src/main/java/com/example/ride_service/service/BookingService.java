package com.example.ride_service.service;

import com.example.ride_service.dto.BookingCreateRequest;
import com.example.ride_service.entity.Booking;
import com.example.ride_service.entity.BookingStatus;
import com.example.ride_service.entity.Ride;
import com.example.ride_service.repository.BookingRepository;
import com.example.ride_service.repository.RideRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BookingService {
    private final BookingRepository bookingRepository;
    private final RideRepository rideRepository;

    @Transactional
    public Booking create(String passengerId, String passengerUsername, String passengerEmail, String firstName, String lastName, BookingCreateRequest req) {
        if (req == null || req.getRide() == null) {
            throw new IllegalArgumentException("ride is required");
        }
        if (req.getSeats() == null || req.getSeats() <= 0) {
            throw new IllegalArgumentException("seats must be >= 1");
        }

        Ride ride = rideRepository.findById(req.getRide())
                .orElseThrow(() -> new IllegalArgumentException("Ride not found"));

        if (passengerId != null && passengerId.equals(ride.getDriverId())) {
            throw new IllegalArgumentException("Driver cannot book their own ride");
        }

        bookingRepository.findByRideIdAndPassengerId(ride.getId(), passengerId).ifPresent(existing -> {
            if (existing.getStatus() != BookingStatus.CANCELLED && existing.getStatus() != BookingStatus.DECLINED) {
                throw new IllegalStateException("You already requested this ride");
            }
        });

        Integer available = ride.getSeatsAvailable() == null ? 0 : ride.getSeatsAvailable();
        if (available < req.getSeats()) {
            throw new IllegalStateException("Not enough seats available");
        }

        boolean instant = Boolean.TRUE.equals(ride.getInstantBooking());
        BookingStatus initialStatus = instant ? BookingStatus.ACCEPTED : BookingStatus.PENDING;

        Booking booking = Booking.builder()
                .ride(ride)
                .passengerId(passengerId)
                .passengerUsername(passengerUsername)
                .passengerEmail(passengerEmail)
                .passengerFirstName(firstName)
                .passengerLastName(lastName)
                .seats(req.getSeats())
                .message(req.getMessage())
                .status(initialStatus)
                .build();

        Booking saved = bookingRepository.save(booking);

        if (instant) {
            ride.setSeatsAvailable(available - req.getSeats());
            rideRepository.save(ride);
        }

        return saved;
    }

    public Booking getById(UUID bookingId) {
        return bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));
    }

    public List<Booking> listForPassenger(String passengerId, BookingStatus status) {
        if (status == null) return bookingRepository.findByPassengerId(passengerId);
        return bookingRepository.findByPassengerIdAndStatus(passengerId, status);
    }

    public List<Booking> listForDriver(String driverId, BookingStatus status) {
        if (status == null) return bookingRepository.findByRideDriverId(driverId);
        return bookingRepository.findByRideDriverIdAndStatus(driverId, status);
    }

    public List<Booking> listForRide(UUID rideId) {
        return bookingRepository.findByRideId(rideId);
    }

    @Transactional
    public Booking accept(String driverId, UUID bookingId) {
        Booking booking = getById(bookingId);
        Ride ride = booking.getRide();

        if (!driverId.equals(ride.getDriverId())) {
            throw new SecurityException("Forbidden");
        }
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException("Booking is not pending");
        }

        int seatsRequested = booking.getSeats() == null ? 0 : booking.getSeats();
        int available = ride.getSeatsAvailable() == null ? 0 : ride.getSeatsAvailable();
        if (available < seatsRequested) {
            throw new IllegalStateException("Not enough seats available");
        }

        booking.setStatus(BookingStatus.ACCEPTED);
        ride.setSeatsAvailable(available - seatsRequested);

        rideRepository.save(ride);
        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking decline(String driverId, UUID bookingId) {
        Booking booking = getById(bookingId);
        Ride ride = booking.getRide();

        if (!driverId.equals(ride.getDriverId())) {
            throw new SecurityException("Forbidden");
        }
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException("Booking is not pending");
        }

        booking.setStatus(BookingStatus.DECLINED);
        return bookingRepository.save(booking);
    }

    @Transactional
    public void cancel(String passengerId, UUID bookingId) {
        Booking booking = getById(bookingId);
        if (!passengerId.equals(booking.getPassengerId())) {
            throw new SecurityException("Forbidden");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) return;

        Ride ride = booking.getRide();
        if (booking.getStatus() == BookingStatus.ACCEPTED) {
            int available = ride.getSeatsAvailable() == null ? 0 : ride.getSeatsAvailable();
            ride.setSeatsAvailable(available + (booking.getSeats() == null ? 0 : booking.getSeats()));
            rideRepository.save(ride);
        }

        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);
    }
}

