# Microservices Slima — Spring Boot + React

Architecture : Config Server, Eureka, API Gateway, Event Service, Event async consumer, Auth Service, Ride Service, et **un seul frontend React (Vite)** dans `frontend/`.

## Prerequisites

- Java 17+
- Maven 3.8+ (ou `mvnw.cmd` à la racine)
- Node.js 18+ et npm (pour `frontend/`)
- MySQL 8+ — requis pour **auth-service** et **ride-service** (base `ride_db`)
- Docker Desktop (optionnel) — pour la stack `docker-compose.yml`

## Docker Compose

À la racine du dépôt :

```bash
docker compose build
docker compose up -d
```

- **Contexte de build** : répertoire racine (voir chaque `backend/*/Dockerfile`).
- **Infra** : MySQL (`root` / `root`, base `ride_db`), Keycloak (`http://localhost:9090`, admin / admin en dev).
- **Microservices** : config-server, eureka, event-service, auth-service, ride-service, event-async-consumer (port **8084**, pour éviter le conflit avec auth sur 8082), api-gateway.
- Profil Spring **`docker`** + fichiers `*-docker.yml` dans le config-server (Eureka, routes gateway vers les noms de services).

**Keycloak** : créer le realm `ride-share-realm`, le client `ride-frontend` et les utilisateurs / rôles attendus par l’application (ou importer une configuration exportée). Sans cela, auth / JWT ne fonctionneront pas.

Le frontend en local (`npm run dev`) continue d’utiliser le proxy vers `http://localhost:8080` (gateway).

## Base de données

- **Event Service** : par défaut **H2** en mémoire ; MySQL possible avec le profil `mysql` (voir `backend/event-service/src/main/resources/application-mysql.yml` si présent).
- **Auth / Ride** : MySQL `ride_db` (voir `backend/auth-service` et `backend/ride-service`).

## Démarrage backend

Utiliser `.\run-backend.ps1` à la racine, ou dans l’ordre :

1. **Config Server** (8888) — `mvnw.cmd -pl backend/config-server spring-boot:run`
2. **Eureka** (8761) — `mvnw.cmd -pl backend/eureka-server spring-boot:run`
3. **Event Service** (8081) — `mvnw.cmd -pl backend/event-service spring-boot:run`
4. **Auth Service** (8082) — `mvnw.cmd -pl backend/auth-service spring-boot:run`
5. **Ride Service** (8083) — `mvnw.cmd -pl backend/ride-service spring-boot:run`
6. **API Gateway** (8080) — `mvnw.cmd -pl backend/api-gateway spring-boot:run`

Optionnel : **Event Async Consumer** (port **8084**) — `mvnw.cmd -pl backend/event-async-consumer spring-boot:run`

## Frontend (unique)

```bash
cd frontend
npm install
npm run dev
```

L’app Vite est en général sur **http://localhost:5173**. Les appels API passent par le proxy vers la gateway **http://localhost:8080** (`/api/...`).

Pages **Événements** : menu **Events** (liste, création, édition) — même API que l’ancienne app Angular.

## URLs

- Eureka : http://localhost:8761  
- Config Server : http://localhost:8888  
- API (Gateway) : http://localhost:8080  
- Frontend React : http://localhost:5173  

Exemple événements : `http://localhost:8080/api/events` (routé vers l’Event Service).

## Tests avec Postman

1. Importer depuis `postman/` : `Event-API.postman_collection.json`, `Microservices-Slima.postman_environment.json`.
2. Environnement **Microservices Slima - Local** (`baseUrl` = http://localhost:8080).
3. Démarrer les services nécessaires (voir ci‑dessus).

Scénario type : list/create/get/update/delete events, filtres, pagination — voir la collection.

**Stub organisateur** : requête ciblant directement l’Event Service (port 8081) si indiqué dans la collection.

## Features

- **Événements** : CRUD, filtres, pagination.
- **Covoiturage + auth** : via `ride-service`, `auth-service`, Keycloak (configurer selon vos `application.properties`).
