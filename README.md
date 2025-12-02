# DSA Tracker

A simple web application to track Data Structures and Algorithms problems organized by Topics and Subtopics.

## Features

- User authentication (single admin user)
- CRUD operations for Topics, Subtopics, and Problems
- Dashboard with metrics (total problems, solved, unsolved, to revise)
- Clickable problem names that open links in new tabs (URLs hidden from UI)
- Problem status tracking (solved checkbox, revise toggle, notes)

## Tech Stack

- **Frontend**: React, Tailwind CSS
- **Backend**: Node.js, Express
- **Database**: SQLite

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the backend server:
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

   The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

   The frontend will run on `http://localhost:3000`

## Default Login Credentials

- **Username**: `admin`
- **Password**: `admin123`

## Project Structure

```
DSA Tracker/
├── backend/
│   ├── server.js              # Express server
│   ├── routes/
│   │   ├── auth.js           # Authentication routes
│   │   └── api.js            # CRUD API routes
│   ├── models/
│   │   └── database.js       # Database operations
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.js           # Main app component
│   │   ├── components/
│   │   │   ├── Login.js
│   │   │   ├── Dashboard.js
│   │   │   ├── TopicCard.js
│   │   │   ├── SubtopicCard.js
│   │   │   └── ProblemItem.js
│   │   └── index.js
│   └── package.json
└── database/
    └── dsa_tracker.db       # SQLite database (auto-created)
```

## Usage

1. Start both backend and frontend servers
2. Open `http://localhost:3000` in your browser
3. Login with default credentials
4. Create Topics, then Subtopics, then Problems
5. Click on problem names to open their links in new tabs
6. Use checkboxes to mark problems as solved or to revise
7. Add notes to problems for quick reference

## Notes

- Passwords are stored in plain text (as per requirements)
- The database is automatically created on first run
- All data persists in SQLite database file
- Problem URLs are hidden from the UI but accessible via click

