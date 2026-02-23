const express = require('express');
const router = express.Router();

// Record a metric
router.post('/', (req, res) => {
  try {
    const { metricsService } = req.app.locals;
    const { deploymentId, ...metricData } = req.body;

    if (!deploymentId) {
      return res.status(400).json({ error: 'deploymentId is required' });
    }

    const metric = metricsService.recordMetric(deploymentId, metricData);
    res.status(201).json(metric);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get metrics for a deployment
router.get('/deployment/:deploymentId', (req, res) => {
  try {
    const { metricsService } = req.app.locals;
    const metrics = metricsService.getMetricsByDeployment(req.params.deploymentId);
    res.json(metrics);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get latest metric for a deployment
router.get('/deployment/:deploymentId/latest', (req, res) => {
  try {
    const { metricsService } = req.app.locals;
    const metric = metricsService.getLatestMetric(req.params.deploymentId);

    if (!metric) {
      return res.status(404).json({ error: 'No metrics found' });
    }

    res.json(metric);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get aggregated metrics for a deployment
router.get('/deployment/:deploymentId/aggregated', (req, res) => {
  try {
    const { metricsService } = req.app.locals;
    const metrics = metricsService.getAggregatedMetrics(req.params.deploymentId);

    if (!metrics) {
      return res.status(404).json({ error: 'No metrics found' });
    }

    res.json(metrics);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Simulate metrics (for testing)
router.post('/simulate', (req, res) => {
  try {
    const { metricsService } = req.app.locals;
    const { deploymentId, scenario } = req.body;

    if (!deploymentId) {
      return res.status(400).json({ error: 'deploymentId is required' });
    }

    const metric = metricsService.generateSimulatedMetric(deploymentId, scenario);
    res.status(201).json(metric);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
