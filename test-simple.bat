@echo off
echo ========================================
echo Canary Deployment - Simple Test
echo ========================================
echo.

echo Step 1: Getting all deployments...
echo.
curl http://localhost:5000/api/deployments
echo.
echo.

echo ========================================
echo Look at the output above and find the "id" field
echo Copy the ID value (long string of letters and numbers)
echo.
set /p DEPLOYMENT_ID="Paste your Deployment ID here: "
echo.

echo ========================================
echo Step 2: Simulating NORMAL metrics...
echo This will make your deployment progress normally
echo.
curl -X POST http://localhost:5000/api/metrics/simulate -H "Content-Type: application/json" -d "{\"deploymentId\": \"%DEPLOYMENT_ID%\", \"scenario\": \"normal\"}"
echo.
echo.

echo ========================================
echo Step 3: Check your browser!
echo - Go to http://localhost:3000
echo - Click on "Dashboard" tab
echo - You should see the metrics chart updating
echo - Traffic percentage will increase
echo.

pause
echo.

echo ========================================
echo Want to trigger a ROLLBACK?
echo.
set /p TRIGGER_ROLLBACK="Type YES to trigger rollback: "

if /i "%TRIGGER_ROLLBACK%"=="YES" (
    echo.
    echo Simulating HIGH ERROR rate...
    echo This will trigger automatic rollback!
    echo.
    curl -X POST http://localhost:5000/api/metrics/simulate -H "Content-Type: application/json" -d "{\"deploymentId\": \"%DEPLOYMENT_ID%\", \"scenario\": \"high-error\"}"
    echo.
    echo.
    echo ========================================
    echo ROLLBACK TRIGGERED!
    echo Check your browser:
    echo - Red pulsing alert badge will appear
    echo - Deployment status will change to "ROLLED_BACK"
    echo - Check the "Alerts" tab for details
    echo ========================================
)

echo.
echo Test complete! Check your browser to see the results.
pause
