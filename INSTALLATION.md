# Installation & Setup Guide

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14.0.0 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- A modern web browser (Chrome, Firefox, Edge, Safari)

## Step-by-Step Installation

### 1. Navigate to Project Directory

```bash
cd "c:\Users\R JOSE NAVYA\OneDrive\Desktop\Canary"
```

### 2. Install Backend Dependencies

```bash
npm install
```

This will install:
- express
- cors
- ws (WebSocket)
- uuid
- dotenv
- axios
- nodemon (dev dependency)
- concurrently (dev dependency)

### 3. Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

This will install:
- react
- react-dom
- react-scripts
- recharts
- axios
- And all React dependencies

### 4. Configuration (Optional)

The `.env` file is already configured with default values. You can modify it if needed:

```env
PORT=5000                          # Backend server port
FRONTEND_URL=http://localhost:3000 # Frontend URL for CORS
CANARY_TRAFFIC_PERCENTAGE=10       # Initial traffic percentage
VALIDATION_INTERVAL_MS=30000       # Validation check interval (30 seconds)
ERROR_THRESHOLD=5                  # Maximum error rate % before rollback
LATENCY_THRESHOLD_MS=2000          # Maximum latency before rollback
ROLLBACK_ENABLED=true              # Enable automatic rollback
```

## Running the Application

### Option 1: Run Everything Together (Recommended)

```bash
npm run dev
```

This command will:
- Start the backend server on port 5000
- Start the frontend development server on port 3000
- Open both in your terminal with live reload

### Option 2: Run Backend and Frontend Separately

**Terminal 1 - Backend:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
npm run client
```

## Accessing the Application

Once started, you can access:

- **Frontend Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health
- **WebSocket**: ws://localhost:5000

## Verify Installation

### 1. Check Backend
Open http://localhost:5000/health in your browser. You should see:
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

### 2. Check Frontend
Open http://localhost:3000 - You should see the Canary Release Management System dashboard.

### 3. Check WebSocket Connection
The connection status indicator in the top right of the dashboard should show "● Connected" in green.

## Common Issues & Solutions

### Port Already in Use

If port 5000 or 3000 is already in use:

1. Edit `.env` file and change `PORT=5000` to another port (e.g., `PORT=5001`)
2. Update the WebSocket URL in `frontend/src/App.js` line 16 to match
3. Restart the application

### Dependencies Installation Fails

If npm install fails:

1. Clear npm cache:
   ```bash
   npm cache clean --force
   ```

2. Delete `node_modules` folders:
   ```bash
   rm -rf node_modules frontend/node_modules
   ```

3. Reinstall:
   ```bash
   npm install
   cd frontend && npm install
   ```

### WebSocket Connection Issues

If the WebSocket shows "○ Disconnected":

1. Check that the backend server is running
2. Verify no firewall is blocking WebSocket connections
3. Check browser console for connection errors
4. Ensure the WebSocket URL in `frontend/src/App.js` matches your backend port

### Frontend Build Warnings

You may see some warnings about unused variables or dependencies. These are safe to ignore during development.

## Development Workflow

1. **Make Backend Changes**:
   - Edit files in `backend/` directory
   - Nodemon will automatically restart the server

2. **Make Frontend Changes**:
   - Edit files in `frontend/src/` directory
   - React will hot-reload the changes automatically

3. **View Changes**:
   - Backend: Changes take effect immediately
   - Frontend: Browser auto-refreshes

## Building for Production

### Build Frontend

```bash
cd frontend
npm run build
```

This creates an optimized production build in `frontend/build/`

### Run Production Build

For production, you would:
1. Build the frontend
2. Serve static files from backend
3. Use a process manager like PM2
4. Set up a reverse proxy (nginx)
5. Use environment-specific .env files

## Project Structure Overview

```
Canary/
├── backend/              # Backend Node.js application
│   ├── models/          # Data models
│   ├── services/        # Business logic
│   ├── routes/          # API routes
│   └── server.js        # Entry point
├── frontend/            # Frontend React application
│   ├── public/          # Static files
│   └── src/             # React components
│       ├── components/  # UI components
│       ├── services/    # API client
│       └── hooks/       # Custom React hooks
├── .env                 # Environment variables
├── package.json         # Backend dependencies
└── README.md           # Documentation
```

## Next Steps

After installation:

1. Read [QUICK_START.md](QUICK_START.md) for a quick tutorial
2. Read [README.md](README.md) for full documentation
3. Check [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) for feature overview
4. Try creating your first canary deployment!

## Getting Help

If you encounter issues:

1. Check this installation guide
2. Review the error messages in the terminal
3. Check browser console for frontend errors
4. Ensure all prerequisites are met
5. Try the common solutions above

## Uninstalling

To remove the project:

```bash
# Stop all running processes (Ctrl+C)
# Navigate out of the project directory
cd ..
# Delete the project folder
rm -rf Canary
```

Or on Windows:
```bash
# Stop all running processes (Ctrl+C)
# Navigate out of the project directory
cd ..
# Delete the project folder
rmdir /s Canary
```
