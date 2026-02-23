class MetricsService {
  constructor(wsService) {
    this.metrics = new Map(); // deploymentId -> metrics[]
    this.wsService = wsService;
  }

  recordMetric(deploymentId, metricData) {
    if (!this.metrics.has(deploymentId)) {
      this.metrics.set(deploymentId, []);
    }

    const metric = {
      deploymentId,
      timestamp: new Date(),
      requestCount: metricData.requestCount || 0,
      errorCount: metricData.errorCount || 0,
      errorRate: metricData.errorRate || 0,
      latency: metricData.latency || 0,
      successRate: metricData.successRate || 100,
      cpuUsage: metricData.cpuUsage || 0,
      memoryUsage: metricData.memoryUsage || 0
    };

    const deploymentMetrics = this.metrics.get(deploymentId);
    deploymentMetrics.push(metric);

    // Keep only last 100 metrics per deployment
    if (deploymentMetrics.length > 100) {
      deploymentMetrics.shift();
    }

    this.wsService.broadcast({
      type: 'METRIC_RECORDED',
      data: metric
    });

    return metric;
  }

  getMetricsByDeployment(deploymentId) {
    return this.metrics.get(deploymentId) || [];
  }

  getLatestMetric(deploymentId) {
    const metrics = this.metrics.get(deploymentId);
    return metrics && metrics.length > 0 ? metrics[metrics.length - 1] : null;
  }

  getAggregatedMetrics(deploymentId) {
    const metrics = this.metrics.get(deploymentId);
    if (!metrics || metrics.length === 0) {
      return null;
    }

    const totalRequests = metrics.reduce((sum, m) => sum + m.requestCount, 0);
    const totalErrors = metrics.reduce((sum, m) => sum + m.errorCount, 0);
    const avgLatency = metrics.reduce((sum, m) => sum + m.latency, 0) / metrics.length;
    const avgCpuUsage = metrics.reduce((sum, m) => sum + m.cpuUsage, 0) / metrics.length;
    const avgMemoryUsage = metrics.reduce((sum, m) => sum + m.memoryUsage, 0) / metrics.length;

    return {
      deploymentId,
      totalRequests,
      totalErrors,
      errorRate: totalRequests > 0 ? (totalErrors / totalRequests) * 100 : 0,
      avgLatency: Math.round(avgLatency),
      avgCpuUsage: Math.round(avgCpuUsage * 100) / 100,
      avgMemoryUsage: Math.round(avgMemoryUsage * 100) / 100,
      dataPoints: metrics.length
    };
  }

  clearMetrics(deploymentId) {
    this.metrics.delete(deploymentId);
  }

  generateSimulatedMetric(deploymentId, scenario = 'normal') {
    let metricData;

    switch (scenario) {
      case 'high-error':
        metricData = {
          requestCount: Math.floor(Math.random() * 100) + 50,
          errorCount: Math.floor(Math.random() * 20) + 10,
          errorRate: Math.floor(Math.random() * 15) + 8,
          latency: Math.floor(Math.random() * 500) + 300,
          successRate: Math.floor(Math.random() * 15) + 80,
          cpuUsage: Math.random() * 40 + 50,
          memoryUsage: Math.random() * 30 + 60
        };
        break;

      case 'high-latency':
        metricData = {
          requestCount: Math.floor(Math.random() * 100) + 50,
          errorCount: Math.floor(Math.random() * 3),
          errorRate: Math.random() * 3,
          latency: Math.floor(Math.random() * 2000) + 2500,
          successRate: Math.floor(Math.random() * 5) + 95,
          cpuUsage: Math.random() * 30 + 60,
          memoryUsage: Math.random() * 20 + 70
        };
        break;

      default: // normal
        metricData = {
          requestCount: Math.floor(Math.random() * 100) + 50,
          errorCount: Math.floor(Math.random() * 2),
          errorRate: Math.random() * 2,
          latency: Math.floor(Math.random() * 300) + 100,
          successRate: Math.floor(Math.random() * 3) + 97,
          cpuUsage: Math.random() * 30 + 20,
          memoryUsage: Math.random() * 20 + 30
        };
    }

    return this.recordMetric(deploymentId, metricData);
  }
}

module.exports = MetricsService;
