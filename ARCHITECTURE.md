# System Architecture

## Overview

The Canary Release System is built as a full-stack application with real-time communication capabilities.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                            │
│                    (React Application)                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Dashboard  │  Deployments  │  Alerts  │  Create    │  │
│  └──────────────────────────────────────────────────────┘  │
│         │                                        │           │
│         │ HTTP/REST API                          │           │
│         │                                        │           │
│         │                              WebSocket │           │
└─────────┼────────────────────────────────────────┼───────────┘
          │                                        │
          ▼                                        ▼
┌─────────────────────────────────────────────────────────────┐
│                        Backend                              │
│                  (Node.js/Express)                          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                    API Routes                        │  │
│  │  /deployments  │  /metrics  │  /alerts              │  │
│  └──────────────────────────────────────────────────────┘  │
│                           │                                 │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                   Services Layer                     │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐          │  │
│  │  │Deployment│  │ Metrics  │  │  Alert   │          │  │
│  │  │ Service  │  │ Service  │  │ Service  │          │  │
│  │  └──────────┘  └──────────┘  └──────────┘          │  │
│  │       │             │              │                 │  │
│  │  ┌────▼─────────────▼──────────────▼──────────────┐ │  │
│  │  │        WebSocket Service                       │ │  │
│  │  │     (Real-time Broadcasting)                   │ │  │
│  │  └────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────┘  │
│                           │                                 │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  Data Models                         │  │
│  │        Deployment Model  │  Alert Model              │  │
│  └──────────────────────────────────────────────────────┘  │
│                           │                                 │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              In-Memory Storage                       │  │
│  │    (Maps: deployments, alerts, metrics)              │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Component Architecture

### Frontend Components

```
App.js (Main Container)
├── Dashboard
│   ├── Stats Grid
│   ├── Alert Summary
│   │   └── Alert Items
│   ├── Active Deployments
│   │   └── Deployment Cards
│   ├── Metrics Chart (Recharts)
│   └── Recent Deployments
├── DeploymentList
│   ├── Filter Buttons
│   └── Deployment Table
│       └── Action Buttons
├── CreateDeployment
│   └── Deployment Form
└── AlertPanel
    ├── Filter Buttons
    └── Alert Cards
        └── Acknowledge Buttons
```

### Backend Services

```
Server.js (Entry Point)
├── Express App
│   ├── CORS Middleware
│   ├── JSON Parser
│   └── Routes
│       ├── Deployment Routes
│       ├── Metrics Routes
│       └── Alert Routes
├── WebSocket Server
│   └── Client Connection Management
└── Service Layer
    ├── Deployment Service
    │   ├── Create Deployment
    │   ├── Start Deployment
    │   ├── Validate Deployment (Interval)
    │   ├── Update Traffic
    │   ├── Complete Deployment
    │   └── Rollback Deployment
    ├── Metrics Service
    │   ├── Record Metrics
    │   ├── Get Metrics
    │   ├── Aggregate Metrics
    │   └── Simulate Metrics
    ├── Alert Service
    │   ├── Create Alert
    │   ├── Get Alerts
    │   ├── Filter Alerts
    │   └── Acknowledge Alert
    └── WebSocket Service
        ├── Broadcast Messages
        ├── Handle Connections
        └── Manage Clients
```

## Data Flow

### 1. Deployment Creation Flow

```
User Input (Frontend)
    │
    ▼
Create Deployment Form
    │
    ▼
POST /api/deployments
    │
    ▼
Deployment Service
    │
    ├─► Create Deployment Object
    ├─► Store in Memory
    ├─► Create INFO Alert
    └─► Broadcast via WebSocket
            │
            ▼
    All Connected Clients Updated
```

### 2. Deployment Validation Flow

```
Start Deployment
    │
    ▼
Set Status to VALIDATING
    │
    ▼
Start Validation Interval (30s)
    │
    ├─► Get Latest Metrics
    │       │
    │       ├─► Error Rate > Threshold?
    │       │       │
    │       │       ├─YES─► Trigger Rollback
    │       │       │           │
    │       │       │           ├─► Create CRITICAL Alert
    │       │       │           ├─► Set Traffic to 0%
    │       │       │           ├─► Set Status ROLLED_BACK
    │       │       │           └─► Broadcast Update
    │       │       │
    │       │       └─NO──► Continue
    │       │
    │       └─► Latency > Threshold?
    │               │
    │               ├─YES─► Create WARNING/CRITICAL Alert
    │               │       └─► Possible Rollback
    │               │
    │               └─NO──► Validation Passed
    │                           │
    │                           ▼
    │                   Increase Traffic +10%
    │                           │
    │                           ├─► Update Deployment
    │                           ├─► Create INFO Alert
    │                           └─► Broadcast Update
    │
    └─► Traffic >= Target?
            │
            └─YES─► Complete Deployment
                        │
                        ├─► Set Status COMPLETED
                        ├─► Create INFO Alert
                        ├─► Stop Validation
                        └─► Broadcast Update
```

### 3. Real-time Update Flow

```
Backend Event Occurs
    │
    ▼
Service Calls WebSocket Broadcast
    │
    ▼
WebSocket Service
    │
    ├─► Iterate All Connected Clients
    │       │
    │       └─► Send JSON Message
    │
    ▼
Frontend WebSocket Hook
    │
    ├─► Parse Message
    ├─► Update State
    └─► Trigger Re-render
            │
            ▼
    UI Updates Automatically
```

## API Endpoints

### Deployment Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/deployments | Create new deployment |
| GET | /api/deployments | Get all deployments |
| GET | /api/deployments/active | Get active deployments |
| GET | /api/deployments/:id | Get specific deployment |
| POST | /api/deployments/:id/start | Start deployment |
| POST | /api/deployments/:id/rollback | Rollback deployment |
| DELETE | /api/deployments/:id | Delete deployment |

### Metrics Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/metrics | Record metric |
| GET | /api/metrics/deployment/:id | Get deployment metrics |
| GET | /api/metrics/deployment/:id/latest | Get latest metric |
| GET | /api/metrics/deployment/:id/aggregated | Get aggregated metrics |
| POST | /api/metrics/simulate | Simulate metrics |

### Alert Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/alerts | Get all alerts |
| GET | /api/alerts/deployment/:id | Get deployment alerts |
| GET | /api/alerts/severity/:severity | Get alerts by severity |
| GET | /api/alerts/unacknowledged | Get unacknowledged alerts |
| POST | /api/alerts/:id/acknowledge | Acknowledge alert |

## WebSocket Events

### Client → Server

| Event | Description |
|-------|-------------|
| PING | Heartbeat/keep-alive |

### Server → Client

| Event | Description |
|-------|-------------|
| CONNECTED | Initial connection established |
| PONG | Response to PING |
| DEPLOYMENT_CREATED | New deployment created |
| DEPLOYMENT_STARTED | Deployment started |
| DEPLOYMENT_COMPLETED | Deployment completed |
| DEPLOYMENT_ROLLED_BACK | Deployment rolled back |
| TRAFFIC_UPDATED | Traffic percentage updated |
| VALIDATION_STARTED | Validation process started |
| ALERT_CREATED | New alert generated |
| METRIC_RECORDED | New metric recorded |
| ALERTS_ACKNOWLEDGED | Multiple alerts acknowledged |

## State Management

### Backend State (In-Memory)

```javascript
deploymentService: {
  deployments: Map<id, Deployment>
  validationIntervals: Map<id, IntervalId>
}

metricsService: {
  metrics: Map<deploymentId, Metric[]>
}

alertService: {
  alerts: Map<id, Alert>
}

websocketService: {
  clients: Set<WebSocket>
}
```

### Frontend State (React)

```javascript
App Component State: {
  deployments: Deployment[]
  alerts: Alert[]
  activeTab: string
  selectedDeployment: Deployment | null
}

WebSocket Hook State: {
  connected: boolean
  lastMessage: Message | null
}
```

## Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **WebSocket**: ws library
- **Utils**: uuid, dotenv

### Frontend
- **Library**: React 18
- **HTTP Client**: Axios
- **Charts**: Recharts
- **WebSocket**: Native WebSocket API
- **Build Tool**: Create React App

## Security Considerations

### Current Implementation
- CORS enabled for development
- In-memory storage (non-persistent)
- No authentication/authorization
- WebSocket without encryption

### Production Recommendations
1. Add JWT-based authentication
2. Implement HTTPS/WSS
3. Add rate limiting
4. Use database for persistence
5. Implement input validation
6. Add API key management
7. Set up proper CORS policies
8. Add request logging
9. Implement role-based access control

## Scalability Considerations

### Current Limitations
- Single server instance
- In-memory storage
- No horizontal scaling
- No load balancing

### Scaling Recommendations
1. Add Redis for shared state
2. Use database (MongoDB/PostgreSQL)
3. Implement horizontal scaling
4. Add load balancer
5. Use message queue (RabbitMQ)
6. Implement caching strategy
7. Add monitoring (Prometheus)
8. Set up logging (ELK stack)

## Performance Optimizations

1. **Metric Retention**: Keep only last 100 metrics per deployment
2. **WebSocket**: Broadcast only to active connections
3. **Validation Interval**: Configurable (default 30s)
4. **React Optimization**: Memoization in components
5. **Chart Data**: Limit to last 20 data points

## Monitoring & Observability

The system includes:
- Health check endpoint
- Console logging for events
- WebSocket connection status
- Real-time alert notifications
- Metric visualization

For production, add:
- Application Performance Monitoring (APM)
- Distributed tracing
- Centralized logging
- Metric aggregation
- Error tracking (Sentry)
