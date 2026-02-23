const Alert = require('../models/Alert');

class AlertService {
  constructor(wsService) {
    this.alerts = new Map();
    this.wsService = wsService;
  }

  createAlert(data) {
    const alert = new Alert(data);
    this.alerts.set(alert.id, alert);

    this.wsService.broadcast({
      type: 'ALERT_CREATED',
      data: alert.toJSON()
    });

    console.log(`[${alert.severity}] ${alert.message}`);

    return alert;
  }

  getAlert(alertId) {
    return this.alerts.get(alertId);
  }

  getAllAlerts() {
    return Array.from(this.alerts.values()).sort(
      (a, b) => b.timestamp - a.timestamp
    );
  }

  getAlertsByDeployment(deploymentId) {
    return Array.from(this.alerts.values())
      .filter(alert => alert.deploymentId === deploymentId)
      .sort((a, b) => b.timestamp - a.timestamp);
  }

  getAlertsBySeverity(severity) {
    return Array.from(this.alerts.values())
      .filter(alert => alert.severity === severity)
      .sort((a, b) => b.timestamp - a.timestamp);
  }

  getUnacknowledgedAlerts() {
    return Array.from(this.alerts.values())
      .filter(alert => !alert.acknowledged)
      .sort((a, b) => b.timestamp - a.timestamp);
  }

  acknowledgeAlert(alertId, acknowledgedBy = 'system') {
    const alert = this.alerts.get(alertId);
    if (!alert) {
      throw new Error('Alert not found');
    }

    alert.acknowledged = true;
    alert.acknowledgedAt = new Date();
    alert.acknowledgedBy = acknowledgedBy;

    this.wsService.broadcast({
      type: 'ALERT_ACKNOWLEDGED',
      data: alert.toJSON()
    });

    return alert;
  }

  acknowledgeAllAlerts(deploymentId, acknowledgedBy = 'system') {
    const alerts = this.getAlertsByDeployment(deploymentId);
    const acknowledged = [];

    alerts.forEach(alert => {
      if (!alert.acknowledged) {
        alert.acknowledged = true;
        alert.acknowledgedAt = new Date();
        alert.acknowledgedBy = acknowledgedBy;
        acknowledged.push(alert);
      }
    });

    if (acknowledged.length > 0) {
      this.wsService.broadcast({
        type: 'ALERTS_ACKNOWLEDGED',
        data: { deploymentId, count: acknowledged.length }
      });
    }

    return acknowledged;
  }

  deleteAlert(alertId) {
    return this.alerts.delete(alertId);
  }

  clearOldAlerts(olderThanHours = 24) {
    const cutoffTime = new Date(Date.now() - olderThanHours * 60 * 60 * 1000);
    let deletedCount = 0;

    for (const [id, alert] of this.alerts.entries()) {
      if (alert.timestamp < cutoffTime && alert.acknowledged) {
        this.alerts.delete(id);
        deletedCount++;
      }
    }

    return deletedCount;
  }
}

module.exports = AlertService;
