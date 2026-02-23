const express = require('express');
const router = express.Router();

// Create a new deployment
router.post('/', (req, res) => {
  try {
    const { deploymentService } = req.app.locals;
    const deployment = deploymentService.createDeployment(req.body);
    res.status(201).json(deployment.toJSON());
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get all deployments
router.get('/', (req, res) => {
  try {
    const { deploymentService } = req.app.locals;
    const deployments = deploymentService.getAllDeployments();
    res.json(deployments.map(d => d.toJSON()));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get active deployments
router.get('/active', (req, res) => {
  try {
    const { deploymentService } = req.app.locals;
    const deployments = deploymentService.getActiveDeployments();
    res.json(deployments.map(d => d.toJSON()));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get a specific deployment
router.get('/:id', (req, res) => {
  try {
    const { deploymentService } = req.app.locals;
    const deployment = deploymentService.getDeployment(req.params.id);

    if (!deployment) {
      return res.status(404).json({ error: 'Deployment not found' });
    }

    res.json(deployment.toJSON());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start a deployment
router.post('/:id/start', (req, res) => {
  try {
    const { deploymentService } = req.app.locals;
    const deployment = deploymentService.startDeployment(req.params.id);
    res.json(deployment.toJSON());
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Rollback a deployment
router.post('/:id/rollback', (req, res) => {
  try {
    const { deploymentService } = req.app.locals;
    const { reason } = req.body;
    const deployment = deploymentService.rollbackDeployment(
      req.params.id,
      reason || 'Manual rollback'
    );
    res.json(deployment.toJSON());
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Complete a deployment
router.post('/:id/complete', (req, res) => {
  try {
    const { deploymentService } = req.app.locals;
    const deployment = deploymentService.completeDeployment(req.params.id);
    res.json(deployment.toJSON());
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete a deployment
router.delete('/:id', (req, res) => {
  try {
    const { deploymentService } = req.app.locals;
    const deleted = deploymentService.deleteDeployment(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: 'Deployment not found' });
    }

    res.json({ message: 'Deployment deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
