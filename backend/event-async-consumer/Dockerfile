# syntax=docker/dockerfile:1
FROM eclipse-temurin:21-jdk-jammy AS build
WORKDIR /w
COPY pom.xml .
COPY mvnw .
COPY .mvn .mvn
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw
COPY backend ./backend
RUN ./mvnw -B -q -pl backend/event-async-consumer -am package -DskipTests \
    && cp "$(ls backend/event-async-consumer/target/*.jar | grep -v plain | head -n1)" /w/app.jar

FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
COPY --from=build /w/app.jar .
EXPOSE 8084
ENTRYPOINT ["java", "-jar", "app.jar"]
