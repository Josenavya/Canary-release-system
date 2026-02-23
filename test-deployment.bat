@echo off
REM Canary Deployment Test Script for Windows
REM This script helps you test the canary deployment system

set API_URL=http://localhost:5000/api

echo ==================================
echo Canary Deployment Test Script
echo ==================================
echo.

echo Checking if server is running...
curl -s %API_URL%/../health >nul 2>&1
if errorlevel 1 (
    echo Error: Server is not running. Please start it with 'npm run dev'
    exit /b 1
)
echo Server is running
echo.

echo Creating test deployment...
curl -s -X POST %API_URL%/deployments -H "Content-Type: application/json" -d "{\"serviceName\": \"test-api\", \"version\": \"2.0.0\", \"previousVersion\": \"1.9.0\", \"environment\": \"production\", \"trafficPercentage\": 10, \"targetTrafficPercentage\": 100}" > deployment.json

echo Deployment created!
echo.

echo Please check the dashboard at http://localhost:3000
echo.

echo Next steps:
echo 1. Open http://localhost:3000 to view the dashboard
echo 2. Go to 'Deployments' tab
echo 3. Click 'Start' on the test deployment
echo 4. Monitor the deployment in real-time
echo.

echo To simulate metrics manually, use:
echo curl -X POST %API_URL%/metrics/simulate -H "Content-Type: application/json" -d "{\"deploymentId\": \"YOUR_DEPLOYMENT_ID\", \"scenario\": \"normal\"}"
echo.

echo To trigger rollback, use:
echo curl -X POST %API_URL%/metrics/simulate -H "Content-Type: application/json" -d "{\"deploymentId\": \"YOUR_DEPLOYMENT_ID\", \"scenario\": \"high-error\"}"
echo.

del deployment.json >nul 2>&1

pause
