# Hospital Doctor Appointment Booking

A beginner-friendly full-stack appointment booking starter built with React, Vite, Node.js and Express. Appointment records are saved in a local JSON file on the server.

## Requirements
- Node.js 20 or newer
- npm

## Run locally
1. Extract the ZIP.
2. Open a terminal in the project folder.
3. Install dependencies:
   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```
4. Start both apps:
   ```bash
   npm run dev
   ```
5. Open http://localhost:5173

Frontend: `http://localhost:5173`  
Backend API: `http://localhost:5000/api`

## Features
- Doctor directory with specialty, consultation fee and available times
- Appointment form with patient details, date and time
- Server-side validation and prevention of duplicate doctor/time bookings
- Appointment list with cancel action
- JSON-file persistence in `server/data/appointments.json`

## Important
This is a demo starter, not a production-ready hospital system. Before real patient use, add authentication and role-based access, HTTPS, database backups, audit logs, consent/privacy notices, secure hosting, and compliance with applicable Indian health-data and privacy requirements. Do not enter real patient data into a demo deployment.
