package com.slima.events.repository;

import com.slima.events.model.Event;
import com.slima.events.model.EventType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;

public interface EventRepository extends JpaRepository<Event, Long> {

    @Query("SELECT e FROM Event e WHERE " +
            "(:type IS NULL OR e.type = :type) AND " +
            "(:destination IS NULL OR LOWER(e.destination) LIKE LOWER(CONCAT('%', :destination, '%'))) AND " +
            "(:minPrice IS NULL OR e.price >= :minPrice) AND " +
            "(:maxPrice IS NULL OR e.price <= :maxPrice) AND " +
            "(:fromDate IS NULL OR e.date >= :fromDate) AND " +
            "(:toDate IS NULL OR e.date <= :toDate)")
    Page<Event> findByFilters(
            @Param("type") EventType type,
            @Param("destination") String destination,
            @Param("minPrice") Double minPrice,
            @Param("maxPrice") Double maxPrice,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate,
            Pageable pageable);

    @Query("SELECT e FROM Event e WHERE e.date >= :today")
    Page<Event> findUpcoming(@Param("today") LocalDate today, Pageable pageable);
}
