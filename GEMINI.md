# SAVE THE DHAKA - Project Context & Instructions

## Project Overview
AI-Powered Urban Safety, Law Enforcement & National Security Pilot System for Narayanganj Metropolitan Area.

## Architecture
- **Infrastructure:** Kerberos.io (Video Management & Edge Motion Detection).
- **Backend (AI Engine):** Node.js/Express.js.
  - Port: 5000
  - Libraries: TensorFlow.js (COCO-SSD), Sharp, Canvas, Socket.io.
  - Database: SQLite (reports.sqlite) for persistent incident logging.
- **Frontend (Command Center):** Next.js (Tailwind CSS, Lucide Icons).
  - Port: 3000
  - Features: Real-time dashboard, Live Feed, Incident Logs, Violation Alerts (Helmet, Crowd).

## Workflows & Logic
- **Traffic Intelligence:** Detects vehicles (Car, Bus, Truck, Motorcycle). Flagging motorcycles for 'No Helmet' violations (Prototype logic: Motorcycle found = Violation alert).
- **Security & Anti-Mob:** Monitors 'Person' count. If > 5 persons, triggers 'High Crowd Density' alert.
- **Data Flow:** Kerberos Agent (or Simulator) -> `/webhook` (Express) -> AI Processing -> SQLite Save -> Socket.io Broadcast -> Next.js Dashboard.

## Tone & Communication
- All communication with the user is in **Banglish**.
- Maintain a professional, senior software engineer tone.

## Tech Stack Note
- Use **Next.js** for frontend, **Express** for AI backend.
- Prefer **Vanilla CSS/Tailwind** for styling.
- All AI processing must be done via library calls in Node.js.
