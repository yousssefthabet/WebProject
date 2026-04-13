package com.example.ride_service.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Embeddable
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class RidePreferences {
    @JsonProperty("smoking_allowed")
    private Boolean smokingAllowed;
    
    @JsonProperty("pets_allowed")
    private Boolean petsAllowed;
    
    @JsonProperty("music_allowed")
    private Boolean musicAllowed;
    
    @JsonProperty("chat_allowed")
    private Boolean chatAllowed;
}
