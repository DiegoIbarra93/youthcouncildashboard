# Youth Council Dashboard

A lightweight Vue3 application for managing goals, KPIs, and conducting voting sessions for a youth council.

## Features

- **Goal Management**: Create, edit, and delete goals
- **KPI Tracking**: Associate KPIs with goals and track progress
- **QR Code Voting**: Generate QR codes for easy access to voting interface
- **Voting System**: Members can vote on their top 3 goals (ranked 1st, 2nd, 3rd choice)

## Technology Stack

- **Frontend**: Vue 3 + Vite
- **Backend**: Express.js
- **Database**: SQLite (better-sqlite3)
- **QR Code**: qrcode library

## Project Structure

```
youthcouncildashboard/
├── frontend/          # Vue3 frontend application
├── backend/           # Express.js API server
├── package.json       # Root package.json with convenience scripts
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm

### Installation

1. Install all dependencies:
```bash
npm run install:all
```

Or install manually:
```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a `.env` file (optional, defaults are provided):
```bash
PORT=3000
FRONTEND_URL=http://localhost:5173
NGROK_URL=
```

3. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:3000` and automatically create the SQLite database in `backend/data/youthcouncil.db`.

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Create a `.env` file (optional):
```bash
VITE_API_URL=http://localhost:3000/api
VITE_NGROK_URL=
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`.

## Running the Application

### Development Mode

Open two terminal windows:

**Terminal 1 - Backend:**
```bash
npm run dev:backend
```

**Terminal 2 - Frontend:**
```bash
npm run dev:frontend
```

### Using ngrok

1. Start both backend and frontend servers
2. In a new terminal, start ngrok:
```bash
ngrok http 5173
```

3. Copy the ngrok URL (e.g., `https://abc123.ngrok.io`)
4. Update `frontend/.env` with:
```
VITE_NGROK_URL=https://abc123.ngrok.io
```

5. Restart the frontend server. The QR code will now point to the ngrok URL.

## Usage

### Dashboard (Admin View)

1. Navigate to `http://localhost:5173` (or your ngrok URL)
2. Create goals by filling out the goal form
3. Add KPIs to goals by clicking "+ Add KPI" on any goal card
4. View the QR code in the sidebar - this can be displayed on a screen for members to scan

### Voting Interface

1. Members scan the QR code or navigate to `/voting`
2. Select goals in order:
   - First click = 3rd choice
   - Second click = 2nd choice
   - Third click = 1st choice
3. Click "Submit Votes" to submit
4. Votes are tracked by session (stored in browser sessionStorage)

### Voting Statistics

The dashboard sidebar displays real-time voting statistics showing:
- Number of 1st, 2nd, and 3rd place votes for each goal
- Total votes per goal

## API Endpoints

### Goals
- `GET /api/goals` - Get all goals
- `GET /api/goals/:id` - Get a single goal
- `POST /api/goals` - Create a goal
- `PUT /api/goals/:id` - Update a goal
- `DELETE /api/goals/:id` - Delete a goal
- `GET /api/goals/:id/kpis` - Get KPIs for a goal

### KPIs
- `GET /api/kpis` - Get all KPIs
- `GET /api/kpis/:id` - Get a single KPI
- `POST /api/kpis` - Create a KPI
- `PUT /api/kpis/:id` - Update a KPI
- `DELETE /api/kpis/:id` - Delete a KPI

### Votes
- `POST /api/votes` - Submit votes
- `GET /api/votes/stats` - Get voting statistics

## Database

The SQLite database is automatically created in `backend/data/youthcouncil.db` on first run. The schema includes:

- **goals**: Goal information
- **kpis**: KPI tracking linked to goals
- **votes**: Voting data with session tracking

## Notes

- No authentication is required (as per requirements for local development)
- Voting uses session-based tracking via sessionStorage
- The database file can be deleted to reset all data
- CORS is enabled for cross-origin requests

## Future Enhancements

- User authentication
- Meeting/session management
- Export voting results
- Goal progress tracking
- Activity logging
