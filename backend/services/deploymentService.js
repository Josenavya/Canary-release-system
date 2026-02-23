const Deployment = require('../models/Deployment');

class DeploymentService {
  constructor(metricsService, alertService, wsService) {
    this.deployments = new Map();
    this.metricsService = metricsService;
    this.alertService = alertService;
    this.wsService = wsService;
    this.validationIntervals = new Map();
  }

  createDeployment(data) {
    const deployment = new Deployment(data);
    this.deployments.set(deployment.id, deployment);

    this.alertService.createAlert({
      deploymentId: deployment.id,
      severity: 'INFO',
      type: 'DEPLOYMENT_STATUS',
      message: `New canary deployment created for ${deployment.serviceName} v${deployment.version}`,
      details: { trafficPercentage: deployment.trafficPercentage }
    });

    this.wsService.broadcast({
      type: 'DEPLOYMENT_CREATED',
      data: deployment.toJSON()
    });

    return deployment;
  }

  startDeployment(deploymentId) {
    const deployment = this.deployments.get(deploymentId);
    if (!deployment) {
      throw new Error('Deployment not found');
    }

    deployment.status = 'ACTIVE';
    deployment.startedAt = new Date();
    deployment.updatedAt = new Date();

    this.alertService.createAlert({
      deploymentId: deployment.id,
      severity: 'INFO',
      type: 'DEPLOYMENT_STATUS',
      message: `Canary deployment started for ${deployment.serviceName} v${deployment.version}`,
      details: { trafficPercentage: deployment.trafficPercentage }
    });

    this.wsService.broadcast({
      type: 'DEPLOYMENT_STARTED',
      data: deployment.toJSON()
    });

    // Start validation
    this.startValidation(deploymentId);

    return deployment;
  }

  startValidation(deploymentId) {
    const deployment = this.deployments.get(deploymentId);
    if (!deployment) return;

    deployment.status = 'VALIDATING';
    deployment.updatedAt = new Date();

    const validationInterval = setInterval(() => {
      this.validateDeployment(deploymentId);
    }, parseInt(process.env.VALIDATION_INTERVAL_MS) || 30000);

    this.validationIntervals.set(deploymentId, validationInterval);

    this.wsService.broadcast({
      type: 'VALIDATION_STARTED',
      data: deployment.toJSON()
    });
  }

  validateDeployment(deploymentId) {
    const deployment = this.deployments.get(deploymentId);
    if (!deployment) return;

    const metrics = this.metricsService.getMetricsByDeployment(deploymentId);
    const latestMetric = metrics[metrics.length - 1];

    if (!latestMetric) {
      return;
    }

    const errorThreshold = parseInt(process.env.ERROR_THRESHOLD) || 5;
    const latencyThreshold = parseInt(process.env.LATENCY_THRESHOLD_MS) || 2000;

    let shouldRollback = false;
    let rollbackReason = '';

    // Check error rate
    if (latestMetric.errorRate > errorThreshold) {
      shouldRollback = true;
      rollbackReason = `Error rate ${latestMetric.errorRate}% exceeds threshold of ${errorThreshold}%`;

      this.alertService.createAlert({
        deploymentId: deployment.id,
        severity: 'CRITICAL',
        type: 'ERROR_RATE',
        message: `High error rate detected: ${latestMetric.errorRate}%`,
        details: { errorRate: latestMetric.errorRate, threshold: errorThreshold }
      });
    }

    // Check latency
    if (latestMetric.latency > latencyThreshold) {
      if (!shouldRollback) {
        this.alertService.createAlert({
          deploymentId: deployment.id,
          severity: 'WARNING',
          type: 'LATENCY',
          message: `High latency detected: ${latestMetric.latency}ms`,
          details: { latency: latestMetric.latency, threshold: latencyThreshold }
        });
      }

      if (latestMetric.latency > latencyThreshold * 1.5) {
        shouldRollback = true;
        rollbackReason = `Latency ${latestMetric.latency}ms significantly exceeds threshold of ${latencyThreshold}ms`;

        this.alertService.createAlert({
          deploymentId: deployment.id,
          severity: 'CRITICAL',
          type: 'LATENCY',
          message: `Critical latency detected: ${latestMetric.latency}ms`,
          details: { latency: latestMetric.latency, threshold: latencyThreshold }
        });
      }
    }

    // Perform rollback if needed
    if (shouldRollback && process.env.ROLLBACK_ENABLED !== 'false') {
      this.rollbackDeployment(deploymentId, rollbackReason);
      return;
    }

    // Gradually increase traffic if validation passes
    if (!shouldRollback && deployment.trafficPercentage < deployment.targetTrafficPercentage) {
      deployment.trafficPercentage = Math.min(
        deployment.trafficPercentage + 10,
        deployment.targetTrafficPercentage
      );
      deployment.updatedAt = new Date();

      this.alertService.createAlert({
        deploymentId: deployment.id,
        severity: 'INFO',
        type: 'DEPLOYMENT_STATUS',
        message: `Traffic increased to ${deployment.trafficPercentage}%`,
        details: { trafficPercentage: deployment.trafficPercentage }
      });

      this.wsService.broadcast({
        type: 'TRAFFIC_UPDATED',
        data: deployment.toJSON()
      });
    }

    // Complete deployment if traffic reaches target
    if (deployment.trafficPercentage >= deployment.targetTrafficPercentage) {
      this.completeDeployment(deploymentId);
    }
  }

  completeDeployment(deploymentId) {
    const deployment = this.deployments.get(deploymentId);
    if (!deployment) return;

    deployment.status = 'COMPLETED';
    deployment.completedAt = new Date();
    deployment.updatedAt = new Date();

    // Stop validation
    const interval = this.validationIntervals.get(deploymentId);
    if (interval) {
      clearInterval(interval);
      this.validationIntervals.delete(deploymentId);
    }

    this.alertService.createAlert({
      deploymentId: deployment.id,
      severity: 'INFO',
      type: 'DEPLOYMENT_STATUS',
      message: `Deployment completed successfully for ${deployment.serviceName} v${deployment.version}`,
      details: { finalTrafficPercentage: deployment.trafficPercentage }
    });

    this.wsService.broadcast({
      type: 'DEPLOYMENT_COMPLETED',
      data: deployment.toJSON()
    });

    return deployment;
  }

  rollbackDeployment(deploymentId, reason) {
    const deployment = this.deployments.get(deploymentId);
    if (!deployment) {
      throw new Error('Deployment not found');
    }

    deployment.status = 'ROLLED_BACK';
    deployment.rolledBackAt = new Date();
    deployment.updatedAt = new Date();
    deployment.rollbackReason = reason;
    deployment.trafficPercentage = 0;

    // Stop validation
    const interval = this.validationIntervals.get(deploymentId);
    if (interval) {
      clearInterval(interval);
      this.validationIntervals.delete(deploymentId);
    }

    this.alertService.createAlert({
      deploymentId: deployment.id,
      severity: 'CRITICAL',
      type: 'ROLLBACK',
      message: `Deployment rolled back: ${reason}`,
      details: { reason, version: deployment.version }
    });

    this.wsService.broadcast({
      type: 'DEPLOYMENT_ROLLED_BACK',
      data: deployment.toJSON()
    });

    return deployment;
  }

  getDeployment(deploymentId) {
    return this.deployments.get(deploymentId);
  }

  getAllDeployments() {
    return Array.from(this.deployments.values());
  }

  getActiveDeployments() {
    return Array.from(this.deployments.values()).filter(
      d => d.status === 'ACTIVE' || d.status === 'VALIDATING'
    );
  }

  deleteDeployment(deploymentId) {
    const interval = this.validationIntervals.get(deploymentId);
    if (interval) {
      clearInterval(interval);
      this.validationIntervals.delete(deploymentId);
    }
    return this.deployments.delete(deploymentId);
  }
}

module.exports = DeploymentService;
