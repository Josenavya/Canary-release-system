const { v4: uuidv4 } = require('uuid');

class Deployment {
  constructor(data) {
    this.id = data.id || uuidv4();
    this.serviceName = data.serviceName;
    this.version = data.version;
    this.status = data.status || 'PENDING'; // PENDING, ACTIVE, VALIDATING, FAILED, ROLLED_BACK, COMPLETED
    this.trafficPercentage = data.trafficPercentage || 10;
    this.targetTrafficPercentage = data.targetTrafficPercentage || 100;
    this.environment = data.environment || 'production';
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
    this.startedAt = data.startedAt || null;
    this.completedAt = data.completedAt || null;
    this.rolledBackAt = data.rolledBackAt || null;
    this.metadata = data.metadata || {};
    this.rollbackReason = data.rollbackReason || null;
    this.previousVersion = data.previousVersion || null;
  }

  toJSON() {
    return {
      id: this.id,
      serviceName: this.serviceName,
      version: this.version,
      status: this.status,
      trafficPercentage: this.trafficPercentage,
      targetTrafficPercentage: this.targetTrafficPercentage,
      environment: this.environment,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      startedAt: this.startedAt,
      completedAt: this.completedAt,
      rolledBackAt: this.rolledBackAt,
      metadata: this.metadata,
      rollbackReason: this.rollbackReason,
      previousVersion: this.previousVersion
    };
  }
}

module.exports = Deployment;
