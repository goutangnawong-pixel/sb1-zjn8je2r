import { Alert, MiningRig, MarketPrediction } from '../types/mining';

class AlertService {
  private alerts: Alert[] = [];
  private subscribers: ((alert: Alert) => void)[] = [];
  private thresholds = {
    temperature: 85,
    profitability: 5,
    hashrate: 50,
    powerEfficiency: 0.5
  };

  subscribe(callback: (alert: Alert) => void) {
    this.subscribers.push(callback);
    return () => {
      const index = this.subscribers.indexOf(callback);
      if (index > -1) this.subscribers.splice(index, 1);
    };
  }

  private createAlert(
    type: Alert['type'],
    severity: Alert['severity'],
    message: string,
    rigId?: string
  ): Alert {
    const alert: Alert = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      type,
      severity,
      message,
      rigId,
      timestamp: new Date(),
      acknowledged: false
    };

    this.alerts.unshift(alert);
    this.subscribers.forEach(callback => callback(alert));
    
    return alert;
  }

  checkRigAlerts(rig: MiningRig) {
    // Temperature alerts
    if (rig.temperature > this.thresholds.temperature) {
      this.createAlert(
        'temperature',
        rig.temperature > 90 ? 'critical' : 'high',
        `High temperature detected on ${rig.name}: ${rig.temperature}°C`,
        rig.id
      );
    }

    // Profitability alerts
    if (rig.profitability < this.thresholds.profitability) {
      this.createAlert(
        'profitability',
        rig.profitability < 0 ? 'critical' : 'medium',
        `Low profitability on ${rig.name}: $${rig.profitability.toFixed(2)}/day`,
        rig.id
      );
    }

    // Offline alerts
    if (rig.status === 'offline') {
      this.createAlert(
        'offline',
        'high',
        `Rig ${rig.name} is offline`,
        rig.id
      );
    }

    // Hashrate alerts
    if (rig.hashrate < this.thresholds.hashrate) {
      this.createAlert(
        'profitability',
        'medium',
        `Low hashrate on ${rig.name}: ${rig.hashrate.toFixed(1)} MH/s`,
        rig.id
      );
    }

    // GPU-specific alerts
    rig.gpus.forEach(gpu => {
      if (gpu.temperature > 85) {
        this.createAlert(
          'temperature',
          gpu.temperature > 90 ? 'critical' : 'high',
          `GPU ${gpu.model} overheating: ${gpu.temperature}°C`,
          rig.id
        );
      }
    });
  }

  checkMarketAlerts(predictions: MarketPrediction[]) {
    predictions.forEach(prediction => {
      const priceChange = ((prediction.predictedPrice - prediction.currentPrice) / prediction.currentPrice) * 100;
      
      if (Math.abs(priceChange) > 10 && prediction.confidence > 0.7) {
        this.createAlert(
          'market',
          Math.abs(priceChange) > 20 ? 'high' : 'medium',
          `${prediction.coin} significant price movement predicted: ${priceChange > 0 ? '+' : ''}${priceChange.toFixed(1)}% (${prediction.confidence * 100}% confidence)`
        );
      }

      if (prediction.signal !== 'hold' && prediction.confidence > 0.8) {
        this.createAlert(
          'market',
          'medium',
          `Strong ${prediction.signal.toUpperCase()} signal for ${prediction.coin}: ${prediction.reasoning}`
        );
      }
    });
  }

  acknowledgeAlert(alertId: string) {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
    }
  }

  getAlerts(limit?: number): Alert[] {
    return limit ? this.alerts.slice(0, limit) : this.alerts;
  }

  getUnacknowledgedAlerts(): Alert[] {
    return this.alerts.filter(alert => !alert.acknowledged);
  }

  clearAcknowledgedAlerts() {
    this.alerts = this.alerts.filter(alert => !alert.acknowledged);
  }

  updateThresholds(newThresholds: Partial<typeof this.thresholds>) {
    this.thresholds = { ...this.thresholds, ...newThresholds };
  }

  getThresholds() {
    return { ...this.thresholds };
  }
}

export const alertService = new AlertService();