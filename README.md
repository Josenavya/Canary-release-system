# Canary Release Validation and Rollback System

A comprehensive full-stack application for managing canary deployments with real-time validation, automatic rollback, and an alert system.

## Features

- **Canary Deployment Management**: Create and manage gradual rollouts
- **Real-time Validation**: Continuous monitoring of deployment metrics
- **Automatic Rollback**: Automatic rollback based on error rates and latency thresholds
- **Alert System**: Real-time alerts for critical issues and warnings
- **Live Dashboard**: Monitor all deployments and metrics in real-time
- **WebSocket Integration**: Real-time updates without page refresh

## Architecture

### Backend
- **Node.js/Express**: REST API server
- **WebSocket**: Real-time bidirectional communication
- **In-memory Storage**: Fast data access (can be replaced with database)

### Frontend
- **React**: Modern UI library
- **Recharts**: Beautiful metric visualizations
- **Axios**: HTTP client for API calls
- **Custom WebSocket Hook**: Real-time updates

## Project Structure

```
Canary/
├── backend/
│   ├── models/
│   │   ├── Deployment.js
│   │   └── Alert.js
│   ├── services/
│   │   ├── deploymentService.js
│   │   ├── metricsService.js
│   │   ├── alertService.js
│   │   └── websocketService.js
│   ├── routes/
│   │   ├── deploymentRoutes.js
│   │   ├── metricsRoutes.js
│   │   └── alertRoutes.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.js
│   │   │   ├── DeploymentList.js
│   │   │   ├── CreateDeployment.js
│   │   │   ├── AlertPanel.js
│   │   │   ├── DeploymentCard.js
│   │   │   ├── AlertSummary.js
│   │   │   └── MetricsChart.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── hooks/
│   │   │   └── useWebSocket.js
│   │   └── App.js
│   └── package.json
├── package.json
└── README.md
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Setup Instructions

1. **Clone or navigate to the project directory**
   ```bash
   cd Canary
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd frontend
   npm install
   cd ..
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` file with your settings**
   ```env
   PORT=5000
   FRONTEND_URL=http://localhost:3000
   CANARY_TRAFFIC_PERCENTAGE=10
   VALIDATION_INTERVAL_MS=30000
   ERROR_THRESHOLD=5
   LATENCY_THRESHOLD_MS=2000
   ROLLBACK_ENABLED=true
   ```

## Running the Application

### Development Mode

**Option 1: Run both backend and frontend together**
```bash
npm run dev
```

**Option 2: Run separately**

Terminal 1 (Backend):
```bash
npm run server
```

Terminal 2 (Frontend):
```bash
npm run client
```

### Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **WebSocket**: ws://localhost:5000

## Usage Guide

### 1. Create a Canary Deployment

1. Navigate to the "New Deployment" tab
2. Fill in the deployment details:
   - **Service Name**: Name of your service
   - **Version**: New version to deploy
   - **Previous Version**: Current version (optional)
   - **Environment**: Development/Staging/Production
   - **Initial Traffic %**: Starting traffic percentage (default: 10%)
   - **Target Traffic %**: Final traffic percentage (default: 100%)
3. Click "Create Deployment"

### 2. Start a Deployment

1. Go to the "Deployments" tab
2. Find your deployment with "PENDING" status
3. Click the "Start" button
4. The system will automatically:
   - Begin validation every 30 seconds
   - Gradually increase traffic by 10% if metrics are healthy
   - Automatically rollback if thresholds are exceeded

### 3. Monitor Deployments

**Dashboard Tab**:
- View deployment statistics
- See active alerts
- Monitor real-time metrics
- Track recent deployments

**Deployments Tab**:
- View all deployments
- Filter by status
- Manually trigger rollback

**Alerts Tab**:
- View all system alerts
- Filter by severity
- Acknowledge alerts

### 4. Manual Rollback

1. Navigate to "Deployments" tab
2. Find the active deployment
3. Click "Rollback"
4. Enter a reason
5. Click "Confirm"

## API Endpoints

### Deployments

- `POST /api/deployments` - Create a new deployment
- `GET /api/deployments` - Get all deployments
- `GET /api/deployments/active` - Get active deployments
- `GET /api/deployments/:id` - Get specific deployment
- `POST /api/deployments/:id/start` - Start a deployment
- `POST /api/deployments/:id/rollback` - Rollback a deployment
- `DELETE /api/deployments/:id` - Delete a deployment

### Metrics

- `POST /api/metrics` - Record a metric
- `GET /api/metrics/deployment/:deploymentId` - Get metrics for deployment
- `GET /api/metrics/deployment/:deploymentId/latest` - Get latest metric
- `GET /api/metrics/deployment/:deploymentId/aggregated` - Get aggregated metrics
- `POST /api/metrics/simulate` - Simulate metrics (for testing)

### Alerts

- `GET /api/alerts` - Get all alerts
- `GET /api/alerts/deployment/:deploymentId` - Get alerts for deployment
- `GET /api/alerts/severity/:severity` - Get alerts by severity
- `GET /api/alerts/unacknowledged` - Get unacknowledged alerts
- `POST /api/alerts/:id/acknowledge` - Acknowledge an alert

## Configuration

### Validation Thresholds

Edit `.env` file:

```env
ERROR_THRESHOLD=5           # Maximum error rate % before rollback
LATENCY_THRESHOLD_MS=2000   # Maximum latency in ms before rollback
VALIDATION_INTERVAL_MS=30000 # Validation check interval
```

### Traffic Progression

- **Initial Traffic**: Set when creating deployment
- **Increment**: 10% per successful validation
- **Target**: Configurable target traffic percentage

### Automatic Rollback

Rollback is triggered when:
- Error rate exceeds `ERROR_THRESHOLD`
- Latency exceeds `LATENCY_THRESHOLD_MS * 1.5`

## Alert Severity Levels

- **CRITICAL**: Immediate action required (rollbacks, high error rates)
- **WARNING**: Attention needed (elevated latency, threshold approaching)
- **ERROR**: Error conditions
- **INFO**: Informational messages (deployment status changes)

## WebSocket Events

The system broadcasts these events:

- `DEPLOYMENT_CREATED` - New deployment created
- `DEPLOYMENT_STARTED` - Deployment started
- `DEPLOYMENT_COMPLETED` - Deployment completed successfully
- `DEPLOYMENT_ROLLED_BACK` - Deployment rolled back
- `TRAFFIC_UPDATED` - Traffic percentage updated
- `ALERT_CREATED` - New alert generated
- `METRIC_RECORDED` - New metric recorded

## Testing

### Simulate Metrics

You can simulate different scenarios for testing:

```bash
# Normal metrics
curl -X POST http://localhost:5000/api/metrics/simulate \
  -H "Content-Type: application/json" \
  -d '{"deploymentId": "your-deployment-id", "scenario": "normal"}'

# High error rate (will trigger rollback)
curl -X POST http://localhost:5000/api/metrics/simulate \
  -H "Content-Type: application/json" \
  -d '{"deploymentId": "your-deployment-id", "scenario": "high-error"}'

# High latency (will trigger warnings and potentially rollback)
curl -X POST http://localhost:5000/api/metrics/simulate \
  -H "Content-Type: application/json" \
  -d '{"deploymentId": "your-deployment-id", "scenario": "high-latency"}'
```

## Deployment Status Flow

```
PENDING → ACTIVE → VALIDATING → COMPLETED
                           ↓
                      ROLLED_BACK
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License

## Support

For issues and questions, please create an issue in the repository.

## Future Enhancements

- Database integration (MongoDB, PostgreSQL)
- User authentication and authorization
- Email/SMS notifications
- Integration with CI/CD pipelines
- Kubernetes deployment support
- Historical metrics storage and analysis
- Custom validation rules
- Multi-region deployment support
