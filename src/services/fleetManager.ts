import { MiningRig, FleetStats, GPU } from '../types/mining';
import { miningPoolAPI } from './miningPoolAPI';
import { alertService } from './alertService';

class FleetManager {
  private rigs: Map<string, MiningRig> = new Map();
  private updateInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.initializeDemoRigs();
    this.startMonitoring();
  }

  private initializeDemoRigs() {
    const demoRigs: MiningRig[] = [
      {
        id: 'rig-001',
        name: 'Mining Rig Alpha',
        status: 'online',
        hashrate: 125.5,
        temperature: 72,
        powerConsumption: 320,
        profitability: 18.50,
        pool: 'ethermine',
        lastUpdate: new Date(),
        gpus: [
          {
            id: 'gpu-001-1',
            model: 'RTX 3080',
            temperature: 70,
            fanSpeed: 75,
            hashrate: 42.5,
            powerDraw: 110,
            memoryUsage: 85
          },
          {
            id: 'gpu-001-2',
            model: 'RTX 3080',
            temperature: 74,
            fanSpeed: 78,
            hashrate: 41.8,
            powerDraw: 108,
            memoryUsage: 87
          },
          {
            id: 'gpu-001-3',
            model: 'RTX 3080',
            temperature: 71,
            fanSpeed: 76,
            hashrate: 41.2,
            powerDraw: 102,
            memoryUsage: 83
          }
        ]
      },
      {
        id: 'rig-002',
        name: 'Mining Rig Beta',
        status: 'online',
        hashrate: 98.2,
        temperature: 68,
        powerConsumption: 280,
        profitability: 15.20,
        pool: 'f2pool',
        lastUpdate: new Date(),
        gpus: [
          {
            id: 'gpu-002-1',
            model: 'RTX 3070',
            temperature: 66,
            fanSpeed: 70,
            hashrate: 32.1,
            powerDraw: 95,
            memoryUsage: 80
          },
          {
            id: 'gpu-002-2',
            model: 'RTX 3070',
            temperature: 69,
            fanSpeed: 72,
            hashrate: 33.0,
            powerDraw: 92,
            memoryUsage: 82
          },
          {
            id: 'gpu-002-3',
            model: 'RTX 3070',
            temperature: 70,
            fanSpeed: 74,
            hashrate: 33.1,
            powerDraw: 93,
            memoryUsage: 81
          }
        ]
      },
      {
        id: 'rig-003',
        name: 'Mining Rig Gamma',
        status: 'offline',
        hashrate: 0,
        temperature: 45,
        powerConsumption: 0,
        profitability: 0,
        pool: 'antpool',
        lastUpdate: new Date(Date.now() - 300000), // 5 minutes ago
        gpus: [
          {
            id: 'gpu-003-1',
            model: 'RTX 3060 Ti',
            temperature: 45,
            fanSpeed: 0,
            hashrate: 0,
            powerDraw: 0,
            memoryUsage: 0
          },
          {
            id: 'gpu-003-2',
            model: 'RTX 3060 Ti',
            temperature: 45,
            fanSpeed: 0,
            hashrate: 0,
            powerDraw: 0,
            memoryUsage: 0
          }
        ]
      }
    ];

    demoRigs.forEach(rig => this.rigs.set(rig.id, rig));
  }

  private async updateRigData(rig: MiningRig) {
    try {
      const updatedData = await miningPoolAPI.simulateRigData(rig.id);
      const updatedRig = { ...rig, ...updatedData };
      
      // Update GPU data
      if (updatedRig.status === 'online') {
        updatedRig.gpus = updatedRig.gpus.map(gpu => ({
          ...gpu,
          temperature: updatedRig.temperature + (Math.random() - 0.5) * 5,
          fanSpeed: Math.min(100, Math.max(0, 70 + (updatedRig.temperature - 70) * 2)),
          hashrate: (updatedRig.hashrate / updatedRig.gpus.length) * (0.9 + Math.random() * 0.2),
          powerDraw: (updatedRig.powerConsumption / updatedRig.gpus.length) * (0.9 + Math.random() * 0.2),
          memoryUsage: 75 + Math.random() * 20
        }));
      }

      this.rigs.set(rig.id, updatedRig);
      alertService.checkRigAlerts(updatedRig);
      
      return updatedRig;
    } catch (error) {
      console.error(`Failed to update rig ${rig.id}:`, error);
      return rig;
    }
  }

  private startMonitoring() {
    this.updateInterval = setInterval(async () => {
      const updatePromises = Array.from(this.rigs.values()).map(rig => 
        this.updateRigData(rig)
      );
      
      await Promise.all(updatePromises);
    }, 5000); // Update every 5 seconds
  }

  stopMonitoring() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  getRigs(): MiningRig[] {
    return Array.from(this.rigs.values());
  }

  getRig(id: string): MiningRig | undefined {
    return this.rigs.get(id);
  }

  addRig(rig: MiningRig) {
    this.rigs.set(rig.id, rig);
  }

  removeRig(id: string) {
    this.rigs.delete(id);
  }

  getFleetStats(): FleetStats {
    const rigs = Array.from(this.rigs.values());
    const onlineRigs = rigs.filter(rig => rig.status === 'online');
    
    const totalHashrate = onlineRigs.reduce((sum, rig) => sum + rig.hashrate, 0);
    const totalPowerConsumption = onlineRigs.reduce((sum, rig) => sum + rig.powerConsumption, 0);
    const totalProfitability = onlineRigs.reduce((sum, rig) => sum + rig.profitability, 0);
    const averageTemperature = onlineRigs.length > 0 
      ? onlineRigs.reduce((sum, rig) => sum + rig.temperature, 0) / onlineRigs.length 
      : 0;
    
    const efficiency = totalPowerConsumption > 0 ? totalHashrate / totalPowerConsumption : 0;

    return {
      totalRigs: rigs.length,
      onlineRigs: onlineRigs.length,
      totalHashrate,
      totalPowerConsumption,
      averageTemperature,
      totalProfitability,
      efficiency
    };
  }

  optimizeFleet(): {
    recommendations: string[];
    potentialSavings: number;
    efficiencyGain: number;
  } {
    const rigs = Array.from(this.rigs.values());
    const recommendations: string[] = [];
    let potentialSavings = 0;
    let efficiencyGain = 0;

    rigs.forEach(rig => {
      if (rig.status === 'online') {
        // Temperature optimization
        if (rig.temperature > 80) {
          recommendations.push(`${rig.name}: Reduce temperature (currently ${rig.temperature}°C) - increase fan speed or improve cooling`);
          potentialSavings += 2; // Estimated daily savings
        }

        // Power efficiency optimization
        const efficiency = rig.hashrate / rig.powerConsumption;
        if (efficiency < 0.3) {
          recommendations.push(`${rig.name}: Poor power efficiency (${efficiency.toFixed(3)} MH/W) - consider undervolting or hardware upgrade`);
          potentialSavings += 5;
          efficiencyGain += 0.05;
        }

        // Profitability optimization
        if (rig.profitability < 10) {
          recommendations.push(`${rig.name}: Low profitability ($${rig.profitability.toFixed(2)}/day) - consider switching mining pools or coins`);
          potentialSavings += 3;
        }

        // GPU-specific optimizations
        rig.gpus.forEach(gpu => {
          if (gpu.temperature > 85) {
            recommendations.push(`${rig.name} - ${gpu.model}: Critical temperature (${gpu.temperature}°C) - immediate cooling required`);
          }
          if (gpu.memoryUsage > 95) {
            recommendations.push(`${rig.name} - ${gpu.model}: High memory usage (${gpu.memoryUsage}%) - may cause instability`);
          }
        });
      } else if (rig.status === 'offline') {
        recommendations.push(`${rig.name}: Offline - check power, network connection, and mining software`);
        potentialSavings += rig.profitability || 15; // Lost revenue
      }
    });

    if (recommendations.length === 0) {
      recommendations.push('Fleet is running optimally - no immediate actions required');
    }

    return {
      recommendations,
      potentialSavings,
      efficiencyGain
    };
  }
}

export const fleetManager = new FleetManager();