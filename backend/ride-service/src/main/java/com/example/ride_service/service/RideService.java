package com.example.ride_service.service;

import com.example.ride_service.entity.Car;
import com.example.ride_service.entity.Ride;
import com.example.ride_service.entity.RideStatus;
import com.example.ride_service.repository.CarRepository;
import com.example.ride_service.repository.RideRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import org.springframework.data.jpa.domain.Specification;
import com.example.ride_service.specification.RideSpecifications;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RideService {

    private final RideRepository rideRepository;
    private final CarRepository carRepository;

    // ─── Ride Management ───────────────────────────────────────────────────

    public Ride createRide(Ride ride) {
        // In a real app, we would get this from the Auth context/token
        // For now, let's assume it's provided or handled by controller
        ride.setStatus(RideStatus.ACCEPTED); // Default status for offered rides
        return rideRepository.save(ride);
    }

    public List<Ride> getAllRides() {
        // By default, only show rides that can still be booked
        return rideRepository.findAll(Specification.where(RideSpecifications.hasAvailableSeats()));
    }

    public List<Ride> getRidesByDriver(String driverId) {
        return rideRepository.findByDriverId(driverId);
    }

    public Optional<Ride> getRideById(UUID id) {
        return rideRepository.findById(id);
    }

    public List<Ride> searchRides(String origin, String destination, LocalDateTime date, Double minPrice, Double maxPrice, Integer minSeats, Boolean instantBooking, String driverId) {
        Specification<Ride> spec = Specification.where(RideSpecifications.hasAvailableSeats())
                .and(RideSpecifications.hasOrigin(origin))
                .and(RideSpecifications.hasDestination(destination))
                .and(RideSpecifications.hasDepartureDate(date))
                .and(RideSpecifications.hasMinPrice(minPrice))
                .and(RideSpecifications.hasMaxPrice(maxPrice))
                .and(RideSpecifications.hasMinSeats(minSeats))
                .and(RideSpecifications.isInstantBooking(instantBooking))
                .and(RideSpecifications.hasDriverId(driverId));

        return rideRepository.findAll(spec);
    }

    public Ride updateRide(UUID id, Ride updatedRide) {
        Ride existing = rideRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ride not found with id: " + id));

        existing.setOrigin(updatedRide.getOrigin());
        existing.setOriginAddress(updatedRide.getOriginAddress());
        existing.setDestination(updatedRide.getDestination());
        existing.setDestinationAddress(updatedRide.getDestinationAddress());
        existing.setDepartureTime(updatedRide.getDepartureTime());
        existing.setPrice(updatedRide.getPrice());
        existing.setSeatsAvailable(updatedRide.getSeatsAvailable());
        existing.setTotalSeats(updatedRide.getTotalSeats());
        existing.setDescription(updatedRide.getDescription());
        existing.setInstantBooking(updatedRide.getInstantBooking());
        existing.setPreferences(updatedRide.getPreferences());
        existing.setStatus(updatedRide.getStatus());

        return rideRepository.save(existing);
    }

    public void deleteRide(UUID id) {
        rideRepository.deleteById(id);
    }

    // ─── Car Management ─────────────────────────────────────────────────────

    public Car saveOrUpdateCar(String driverId, String make, String model, String color, int year, String imageUrl) {
        Optional<Car> existingCar = carRepository.findByDriverId(driverId);

        Car car = existingCar.orElse(new Car());
        car.setDriverId(driverId);
        car.setMake(make);
        car.setModel(model);
        car.setColor(color);
        car.setYear(year);
        if (imageUrl != null) {
            car.setCarImageUrl(imageUrl);
        }

        return carRepository.save(car);
    }

    public Optional<Car> getCarByDriverId(String driverId) {
        return carRepository.findByDriverId(driverId);
    }
}
