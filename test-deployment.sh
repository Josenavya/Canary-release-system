#!/bin/bash

# Canary Deployment Test Script
# This script helps you test the canary deployment system

API_URL="http://localhost:5000/api"

echo "=================================="
echo "Canary Deployment Test Script"
echo "=================================="
echo ""

# Check if server is running
echo "Checking if server is running..."
curl -s ${API_URL}/../health > /dev/null
if [ $? -ne 0 ]; then
    echo "Error: Server is not running. Please start it with 'npm run dev'"
    exit 1
fi
echo "✓ Server is running"
echo ""

# Create a test deployment
echo "Creating test deployment..."
DEPLOYMENT=$(curl -s -X POST ${API_URL}/deployments \
  -H "Content-Type: application/json" \
  -d '{
    "serviceName": "test-api",
    "version": "2.0.0",
    "previousVersion": "1.9.0",
    "environment": "production",
    "trafficPercentage": 10,
    "targetTrafficPercentage": 100
  }')

DEPLOYMENT_ID=$(echo $DEPLOYMENT | grep -o '"id":"[^"]*' | cut -d'"' -f4)

if [ -z "$DEPLOYMENT_ID" ]; then
    echo "Error: Failed to create deployment"
    exit 1
fi

echo "✓ Deployment created with ID: $DEPLOYMENT_ID"
echo ""

# Start the deployment
echo "Starting deployment..."
curl -s -X POST ${API_URL}/deployments/${DEPLOYMENT_ID}/start > /dev/null
echo "✓ Deployment started"
echo ""

# Simulate some normal metrics
echo "Simulating normal metrics (5 iterations)..."
for i in {1..5}; do
    curl -s -X POST ${API_URL}/metrics/simulate \
      -H "Content-Type: application/json" \
      -d "{\"deploymentId\": \"${DEPLOYMENT_ID}\", \"scenario\": \"normal\"}" > /dev/null
    echo "  Metric $i/5 recorded"
    sleep 2
done
echo "✓ Normal metrics simulated"
echo ""

# Ask if user wants to test rollback
read -p "Do you want to test automatic rollback? (y/n): " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Triggering rollback by simulating high error rate..."
    for i in {1..3}; do
        curl -s -X POST ${API_URL}/metrics/simulate \
          -H "Content-Type: application/json" \
          -d "{\"deploymentId\": \"${DEPLOYMENT_ID}\", \"scenario\": \"high-error\"}" > /dev/null
        echo "  High error metric $i/3 recorded"
        sleep 2
    done
    echo "✓ Rollback should have been triggered!"
    echo ""
fi

# Show deployment status
echo "Current deployment status:"
curl -s ${API_URL}/deployments/${DEPLOYMENT_ID} | grep -o '"status":"[^"]*' | cut -d'"' -f4
echo ""

# Show alerts
echo "Checking alerts..."
ALERTS=$(curl -s ${API_URL}/alerts/deployment/${DEPLOYMENT_ID})
ALERT_COUNT=$(echo $ALERTS | grep -o '"id"' | wc -l)
echo "✓ $ALERT_COUNT alerts generated for this deployment"
echo ""

echo "=================================="
echo "Test completed!"
echo "=================================="
echo ""
echo "Next steps:"
echo "1. Open http://localhost:3000 to view the dashboard"
echo "2. Check the 'Deployments' tab to see your test deployment"
echo "3. Check the 'Alerts' tab to see generated alerts"
echo "4. Monitor real-time metrics in the 'Dashboard' tab"
echo ""
