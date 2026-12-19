# HKN Sarsa - Handball Khel Nursery Website

Official full-stack web platform for **Handball Khel Nursery Sarsa (HKN Sarsa)**, providing free handball coaching, structured training, player registration, digital ID cards, geofenced attendance, community player profiles, and an AI-powered bilingual assistant (English, Hinglish & Hindi).

- **Location:** VPO Sarsa, Pehowa, Kurukshetra, Haryana 136128 (Plus Code: `WMJ9+87`)
- **Training Opens:** 4:30 PM
- **Contact:** `+91 98964 50005` | `hknsarsa@gmail.com`

## Project Structure

- `Frontend/` - React + Vite frontend (`http://localhost:5173`)
- `Backend/` - Express 5 + Mongoose 9 API server (`http://localhost:5000`)
- `Chatbot/backend/` - Hybrid Gemini AI + FAQ assistant (`http://localhost:5005`)

## Key Features

- **Registration & Member Profile:** Multi-step player registration with Blood Group, photo compression, container-level Edit/Save/Discard, and local demo fallback.
- **Dual-Sided ID Card & Scannable QR:** Vertical badge (Front + Back) with download/print support and a live QR code linking to `/players/<memberId>`.
- **Privacy-Safe Public Community (`/players`):** Browse registered athletes without exposing private fields (phone, email, password, Aadhaar, DOB, age, blood group, or address).
- **Geofence Attendance (`/attendance`):** Visible only to registered HKN Sarsa players. GPS + Haversine check (`150m` radius around `29.9308435, 76.6681908`) marks Present/Absent automatically with coach CSV export.
- **Achievements Credentials:** ID-card-styled cards with event, position, level, date, venue, 12-60 word description validator, and optional proof upload (image/PDF, max 5 MB).
- **Interactive Map (`/contact`):** Highlighted Google Maps embed for Handball Khel Nursery Sarsa with turn-by-turn directions from user location.
- **HKN Sarsa AI Assistant:** Hybrid Gemini (`gemini-3.5-flash-lite`) + local FAQ fallback supporting English, Hinglish, and Hindi.

## Local Setup (3 Terminals)

1. **Backend (`http://localhost:5000`):** `cd Backend && npm install && npm run dev:local`
2. **Chatbot (`http://localhost:5005`):** `cd Chatbot/backend && npm install`, add `GEMINI_API_KEY=your_key` to `Chatbot/backend/.env` (optional), then run `LOCAL_DEMO_MODE=true npm run dev`
3. **Frontend (`http://localhost:5173`):** `cd Frontend && npm install && npm run dev` (use `npm run dev -- --host` to test QR scanning on Wi-Fi)

## Environment Variables (Never Commit `.env`)

- `Backend/.env`: `MONGO_URI`, `JWT_SECRET`, `PORT` (default `5000`), `FRONTEND_URL`
- `Chatbot/backend/.env`: `GEMINI_API_KEY`, `PORT` (default `5005`), `MONGO_URI_CHATBOT` (optional), `MONGO_URI_MAIN` (optional)
- `Frontend/.env`: `VITE_API_URL`, `VITE_CHATBOT_URL`

## API Overview

- `GET /api/health` - Backend health check
- `GET /api/players`, `GET /api/players/:memberId` - Public privacy-safe player profiles
- `POST /api/attendance/check-in`, `GET /api/attendance/me`, `GET /api/attendance/roster` - Geofence attendance
- `POST /api/contact` - Contact inquiry endpoint
- `POST /api/chat` (port `5005`) - Hybrid Gemini AI + FAQ assistant
