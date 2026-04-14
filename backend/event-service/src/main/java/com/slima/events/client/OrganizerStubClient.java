package com.slima.events.client;

import com.slima.events.dto.OrganizerStubResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "organizer-stub", url = "${app.stub.base-url}")
public interface OrganizerStubClient {

    @GetMapping("/internal/stub/organizer/{id}")
    OrganizerStubResponse getOrganizer(@PathVariable("id") Long id);
}
