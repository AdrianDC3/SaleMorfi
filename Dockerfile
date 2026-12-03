# Compilar SaleMorfi con Java 25 y Maven
FROM maven:3.9-eclipse-temurin-25 AS build

WORKDIR /app

COPY pom.xml .
COPY src ./src

RUN mvn clean package -DskipTests

# Ejecutar SaleMorfi con Java 25
FROM eclipse-temurin:25-jre-alpine

WORKDIR /app

COPY --from=build /app/target/salemorfi-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8080

CMD ["java", "-jar", "app.jar"]
