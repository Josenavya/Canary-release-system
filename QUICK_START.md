# Quick Start Guide

## Get Started in 3 Steps

### 1. Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Start the Application

```bash
# Run both backend and frontend
npm run dev
```

The application will start:
- Backend: http://localhost:5000
- Frontend: http://localhost:3000

### 3. Create Your First Canary Deployment

1. Open http://localhost:3000 in your browser
2. Click on "New Deployment" tab
3. Fill in the form:
   - Service Name: `my-api`
   - Version: `2.0.0`
   - Environment: `production`
   - Initial Traffic: `10%`
   - Target Traffic: `100%`
4. Click "Create Deployment"
5. Go to "Deployments" tab and click "Start"

## What Happens Next?

The system will:
- Start with 10% traffic to the new version
- Validate metrics every 30 seconds
- Increase traffic by 10% if validation passes
- Automatically rollback if error rate > 5% or latency > 2000ms
- Complete when traffic reaches 100%

## Testing the Rollback Feature

To see the automatic rollback in action:

1. Create and start a deployment
2. Open a new terminal and simulate high error rate:

```bash
curl -X POST http://localhost:5000/api/metrics/simulate \
  -H "Content-Type: application/json" \
  -d "{\"deploymentId\": \"<your-deployment-id>\", \"scenario\": \"high-error\"}"
```

3. Watch the dashboard - the deployment will automatically rollback!

## Dashboard Overview

- **Dashboard**: View statistics, active deployments, and alerts
- **Deployments**: Manage all deployments, filter by status
- **New Deployment**: Create new canary deployments
- **Alerts**: View and acknowledge system alerts

## Need Help?

Check the full README.md for detailed documentation.
