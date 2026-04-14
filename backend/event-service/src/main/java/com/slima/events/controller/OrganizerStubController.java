package com.slima.events.controller;

import com.slima.events.dto.OrganizerStubResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/internal/stub")
public class OrganizerStubController {

    @GetMapping("/organizer/{id}")
    public ResponseEntity<OrganizerStubResponse> getOrganizer(@PathVariable Long id) {
        if (id == null || id <= 0) {
            return ResponseEntity.badRequest().build();
        }
        OrganizerStubResponse stub = new OrganizerStubResponse(id, "Stub Organizer #" + id, true);
        return ResponseEntity.ok(stub);
    }
}
