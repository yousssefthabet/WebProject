package com.example.auth_service.service;

import com.example.auth_service.config.KeycloakProps;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.net.URI;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class KeycloakService {

    private final KeycloakProps props;

    private RestClient rest() {
        return RestClient.builder().baseUrl(props.baseUrl()).build();
    }

    public Map<String, Object> passwordGrantToken(String usernameOrEmail, String password) {
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("grant_type", "password");
        form.add("client_id", props.publicClientId());
        form.add("username", usernameOrEmail);
        form.add("password", password);
        form.add("scope", "openid");

        return rest()
                .post()
                .uri("/realms/{realm}/protocol/openid-connect/token", props.realm())
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .accept(MediaType.APPLICATION_JSON)
                .body(form)
                .retrieve()
                .body(Map.class);
    }

    public String adminAccessToken() {
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("grant_type", "password");
        form.add("client_id", "admin-cli");
        form.add("username", props.adminUsername());
        form.add("password", props.adminPassword());

        Map<String, Object> token = rest()
                .post()
                .uri("/realms/master/protocol/openid-connect/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .accept(MediaType.APPLICATION_JSON)
                .body(form)
                .retrieve()
                .body(Map.class);

        Object access = token == null ? null : token.get("access_token");
        if (!(access instanceof String s) || s.isBlank()) {
            throw new IllegalStateException("Failed to get Keycloak admin access token");
        }
        return s;
    }

    public String createUserAndAssignRealmRole(
            String email,
            String username,
            String firstName,
            String lastName,
            String password,
            String roleName
    ) {
        String adminToken = adminAccessToken();

        Map<String, Object> userPayload = Map.of(
                "enabled", true,
                "username", username,
                "email", email,
                "firstName", firstName,
                "lastName", lastName,
                "emailVerified", true,
                "credentials", List.of(Map.of(
                        "type", "password",
                        "temporary", false,
                        "value", password
                ))
        );

        var entity = rest()
                .post()
                .uri("/admin/realms/{realm}/users", props.realm())
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.APPLICATION_JSON)
                .body(userPayload)
                .retrieve()
                .toBodilessEntity();

        URI location = entity.getHeaders().getLocation();
        if (location == null) throw new IllegalStateException("Keycloak did not return Location header for created user");

        String path = location.getPath();
        String userId = path.substring(path.lastIndexOf('/') + 1);

        // 1) Try assigning as REALM role
        try {
            Map<String, Object> roleRep = rest()
                    .get()
                    .uri("/admin/realms/{realm}/roles/{roleName}", props.realm(), roleName)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                    .accept(MediaType.APPLICATION_JSON)
                    .retrieve()
                    .body(Map.class);

            rest()
                    .post()
                    .uri("/admin/realms/{realm}/users/{id}/role-mappings/realm", props.realm(), userId)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(List.of(roleRep))
                    .retrieve()
                    .toBodilessEntity();

            return userId;
        } catch (RestClientResponseException ex) {
            if (ex.getStatusCode().value() != 404) throw ex;
        }

        // 2) Fallback: assign as CLIENT role (clientId = props.publicClientId)
        List<Map<String, Object>> clients = rest()
                .get()
                .uri(uriBuilder -> uriBuilder
                        .path("/admin/realms/{realm}/clients")
                        .queryParam("clientId", props.publicClientId())
                        .build(props.realm()))
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .body(List.class);

        if (clients == null || clients.isEmpty()) {
            throw new IllegalStateException("Could not find client: " + props.publicClientId());
        }

        Object clientUuidObj = clients.get(0).get("id");
        if (!(clientUuidObj instanceof String clientUuid) || clientUuid.isBlank()) {
            throw new IllegalStateException("Keycloak client UUID missing for: " + props.publicClientId());
        }

        Map<String, Object> clientRoleRep = rest()
                .get()
                .uri("/admin/realms/{realm}/clients/{clientUuid}/roles/{roleName}", props.realm(), clientUuid, roleName)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .body(Map.class);

        rest()
                .post()
                .uri("/admin/realms/{realm}/users/{id}/role-mappings/clients/{clientUuid}", props.realm(), userId, clientUuid)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.APPLICATION_JSON)
                .body(List.of(clientRoleRep))
                .retrieve()
                .toBodilessEntity();

        return userId;
    }
}

