# PulseWorks AI — Frontend

React + Vite + Tailwind CSS client for **PulseWorks AI**, a team workspace with authentication, dashboard analytics, task management, file attachments, AI task summaries, live chat, and real-time notifications.

## Tech Stack

- **Framework:** React 19, Vite 8
- **Routing:** React Router DOM 7
- **Styling:** Tailwind CSS 4 (`@tailwindcss/vite`)
- **HTTP & Real-time:** Axios, Socket.IO Client

## Folder Structure

```text
frontend/
├── index.html
├── package.json
├── vite.config.js
├── public/
└── src/
    ├── components/    # Navbar, TaskRow, Badges, Attachments, AiSummary, ActivityFeed, etc.
    ├── context/       # AuthContext, SocketContext
    ├── hooks/         # useDebounce, useDirectory
    ├── layouts/       # AppLayout, AuthLayout
    ├── pages/         # Login, Register, Dashboard, Tasks, TaskForm, TaskDetail, Users, UserDetail, Profile, Messages, Notifications, Settings
    ├── services/      # api (Axios), socket
    └── utils/         # date and text helpers
```

## Setup

1. Ensure Node.js 20+ is installed and the PulseWorks AI backend is running (default `http://localhost:5000`).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`. Register the first account to become **Admin**; subsequent accounts are registered as **Members**.

## Available Scripts

- `npm run dev` — Start Vite dev server
- `npm run build` — Build for production (`dist/`)
- `npm run preview` — Preview the production build locally
