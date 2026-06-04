# Easy URL Shortener

A simple URL shortening web app where you can paste a long URL and get a short one back. 
Built as a full-stack project with React on the frontend and Spring Boot on the backend.

## Tech Stack
- Frontend: React, TypeScript, Vite, Recharts, Axios
- Backend: Java 17, Spring Boot 3.5, H2 Database, Lombok
- Testing: JUnit 5 (backend), Vitest + Testing Library (frontend)

## Prerequisites
- Java 17+
- Maven 3.8+
- Node.js 18+ and npm

## How to Run the Backend
```bash
cd backend
mvn spring-boot:run
```
Backend runs at http://localhost:8080

## How to Run the Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at http://localhost:5173

## Seed Data
When the backend starts for the first time, it automatically loads 10 sample URLs with different creation dates and click counts. No manual setup needed.

To reset the data, delete `urlshortener-db.mv.db` from the backend folder and restart.

## How to Run Tests

Backend:
```bash
cd backend
mvn test
```
Backend test results:
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 0.080 s -- in com.urlshort.urlshortner.UrlshortnerApplicationTests
[INFO]
[INFO] Results:
[INFO]
[INFO] Tests run: 6, Failures: 0, Errors: 0, Skipped: 0
[INFO]
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------

Frontend:
```bash
cd frontend
npm test
```
Frontend test results:
Test Files  1 passed (1)
Tests  11 passed (11)
Start at  01:50:57
Duration  11.76s (transform 429ms, setup 688ms, import 3.46s, tests 758ms, environment 5.95s)


## Assumptions and Tradeoffs
- Used H2 file-based database to keep setup simple — no external DB needed
- If the same long URL is submitted twice, it returns the existing short URL instead of creating a new one
- Short codes are randomly generated 5-character strings
- CORS is open for all origins — fine for development, should be restricted in production
