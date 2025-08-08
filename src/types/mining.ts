export interface MiningRig {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'error';
  hashrate: number;
  temperature: number;
  powerConsumption: number;
  profitability: number;
  pool: string;
  lastUpdate: Date;
  gpus: GPU[];
}

export interface GPU {
  id: string;
  model: string;
  temperature: number;
  fanSpeed: number;
  hashrate: number;
  powerDraw: number;
  memoryUsage: number;
}

export interface MiningPool {
  id: string;
  name: string;
  url: string;
  port: number;
  fee: number;
  algorithm: string;
  coin: string;
  status: 'connected' | 'disconnected';
}

export interface MarketPrediction {
  coin: string;
  currentPrice: number;
  predictedPrice: number;
  confidence: number;
  timeframe: '1h' | '24h' | '7d';
  signal: 'buy' | 'sell' | 'hold';
  reasoning: string;
}

export interface Alert {
  id: string;
  type: 'profitability' | 'temperature' | 'offline' | 'market' | 'pool';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  rigId?: string;
  timestamp: Date;
  acknowledged: boolean;
}

export interface FleetStats {
  totalRigs: number;
  onlineRigs: number;
  totalHashrate: number;
  totalPowerConsumption: number;
  averageTemperature: number;
  totalProfitability: number;
  efficiency: number;
}