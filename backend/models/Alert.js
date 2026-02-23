const { v4: uuidv4 } = require('uuid');

class Alert {
  constructor(data) {
    this.id = data.id || uuidv4();
    this.deploymentId = data.deploymentId;
    this.severity = data.severity; // INFO, WARNING, ERROR, CRITICAL
    this.type = data.type; // METRIC_THRESHOLD, ERROR_RATE, LATENCY, ROLLBACK, DEPLOYMENT_STATUS
    this.message = data.message;
    this.details = data.details || {};
    this.timestamp = data.timestamp || new Date();
    this.acknowledged = data.acknowledged || false;
    this.acknowledgedAt = data.acknowledgedAt || null;
    this.acknowledgedBy = data.acknowledgedBy || null;
  }

  toJSON() {
    return {
      id: this.id,
      deploymentId: this.deploymentId,
      severity: this.severity,
      type: this.type,
      message: this.message,
      details: this.details,
      timestamp: this.timestamp,
      acknowledged: this.acknowledged,
      acknowledgedAt: this.acknowledgedAt,
      acknowledgedBy: this.acknowledgedBy
    };
  }
}

module.exports = Alert;
