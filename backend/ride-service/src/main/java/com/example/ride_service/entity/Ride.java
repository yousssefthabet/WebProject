package com.example.ride_service.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "rides")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class Ride {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // Keycloak user id (JWT "sub")
    @Column(nullable = false)
    private String driverId;

    @Column(nullable = false)
    private String origin;

    @JsonProperty("origin_address")
    private String originAddress;

    @Column(nullable = false)
    private String destination;

    @JsonProperty("destination_address")
    private String destinationAddress;

    @Column(nullable = true)
    @JsonProperty("departure_time")
    private LocalDateTime departureTime;

    @JsonProperty("arrival_time")
    private LocalDateTime arrivalTime;

    @Column(nullable = true)
    private Double price;

    @Column(nullable = true)
    @JsonProperty("seats_available")
    private Integer seatsAvailable;

    @Column(nullable = true)
    @JsonProperty("total_seats")
    private Integer totalSeats;

    private String description;

    @JsonProperty("instant_booking")
    private Boolean instantBooking;

    @Embedded
    private RidePreferences preferences;

    @Enumerated(EnumType.STRING)
    private RideStatus status;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
