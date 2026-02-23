const express = require('express');
const router = express.Router();

// Get all alerts
router.get('/', (req, res) => {
  try {
    const { alertService } = req.app.locals;
    const alerts = alertService.getAllAlerts();
    res.json(alerts.map(a => a.toJSON()));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get alerts by deployment
router.get('/deployment/:deploymentId', (req, res) => {
  try {
    const { alertService } = req.app.locals;
    const alerts = alertService.getAlertsByDeployment(req.params.deploymentId);
    res.json(alerts.map(a => a.toJSON()));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get alerts by severity
router.get('/severity/:severity', (req, res) => {
  try {
    const { alertService } = req.app.locals;
    const alerts = alertService.getAlertsBySeverity(req.params.severity);
    res.json(alerts.map(a => a.toJSON()));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get unacknowledged alerts
router.get('/unacknowledged', (req, res) => {
  try {
    const { alertService } = req.app.locals;
    const alerts = alertService.getUnacknowledgedAlerts();
    res.json(alerts.map(a => a.toJSON()));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Acknowledge an alert
router.post('/:id/acknowledge', (req, res) => {
  try {
    const { alertService } = req.app.locals;
    const { acknowledgedBy } = req.body;
    const alert = alertService.acknowledgeAlert(req.params.id, acknowledgedBy);
    res.json(alert.toJSON());
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Acknowledge all alerts for a deployment
router.post('/deployment/:deploymentId/acknowledge-all', (req, res) => {
  try {
    const { alertService } = req.app.locals;
    const { acknowledgedBy } = req.body;
    const alerts = alertService.acknowledgeAllAlerts(req.params.deploymentId, acknowledgedBy);
    res.json({ acknowledged: alerts.length, alerts: alerts.map(a => a.toJSON()) });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete old alerts
router.delete('/old', (req, res) => {
  try {
    const { alertService } = req.app.locals;
    const { olderThanHours } = req.query;
    const deletedCount = alertService.clearOldAlerts(
      olderThanHours ? parseInt(olderThanHours) : 24
    );
    res.json({ message: `Deleted ${deletedCount} old alerts` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
