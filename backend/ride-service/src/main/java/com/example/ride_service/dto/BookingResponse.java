package com.example.ride_service.dto;

import com.example.ride_service.entity.Booking;
import com.example.ride_service.entity.Ride;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;

import java.time.LocalDateTime;
import java.util.UUID;

@Builder
public record BookingResponse(
        UUID id,
        String status,
        Integer seats,
        String message,
        @JsonProperty("created_at") LocalDateTime createdAt,
        Passenger passenger,
        RideSummary ride
) {
    @Builder
    public record Passenger(
            String id,
            String username,
            @JsonProperty("first_name") String firstName,
            @JsonProperty("last_name") String lastName,
            @JsonProperty("full_name") String fullName,
            String avatar,
            Double rating,
            @JsonProperty("rides_taken") Integer ridesTaken
    ) {}

    @Builder
    public record RideSummary(
            UUID id,
            String origin,
            String destination,
            @JsonProperty("departure_time") LocalDateTime departureTime,
            Double price
    ) {}

    public static BookingResponse from(Booking b) {
        Ride r = b.getRide();
        String fullName = String.join(" ",
                b.getPassengerFirstName() == null ? "" : b.getPassengerFirstName(),
                b.getPassengerLastName() == null ? "" : b.getPassengerLastName()
        ).trim();
        if (fullName.isBlank()) {
            fullName = b.getPassengerUsername() != null ? b.getPassengerUsername() : b.getPassengerId();
        }

        return BookingResponse.builder()
                .id(b.getId())
                .status(b.getStatus().name().toLowerCase())
                .seats(b.getSeats())
                .message(b.getMessage())
                .createdAt(b.getCreatedAt())
                .passenger(Passenger.builder()
                        .id(b.getPassengerId())
                        .username(b.getPassengerUsername())
                        .firstName(b.getPassengerFirstName())
                        .lastName(b.getPassengerLastName())
                        .fullName(fullName)
                        .avatar(null)
                        .rating(0.0)
                        .ridesTaken(0)
                        .build())
                .ride(RideSummary.builder()
                        .id(r.getId())
                        .origin(r.getOrigin())
                        .destination(r.getDestination())
                        .departureTime(r.getDepartureTime())
                        .price(r.getPrice())
                        .build())
                .build();
    }
}

