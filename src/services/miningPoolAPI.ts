import { MiningRig } from '../types/mining';

class MiningPoolAPI {
  private apiKeys: Map<string, string> = new Map();
  private baseUrls: Map<string, string> = new Map();

  constructor() {
    // Initialize popular mining pool APIs
    this.baseUrls.set('ethermine', 'https://api.ethermine.org');
    this.baseUrls.set('f2pool', 'https://api.f2pool.com');
    this.baseUrls.set('antpool', 'https://antpool.com/api');
    this.baseUrls.set('slushpool', 'https://slushpool.com/api');
  }

  setApiKey(pool: string, apiKey: string) {
    this.apiKeys.set(pool, apiKey);
  }

  async getPoolStats(poolId: string): Promise<unknown> {
    const baseUrl = this.baseUrls.get(poolId);
    if (!baseUrl) throw new Error(`Unsupported pool: ${poolId}`);

    try {
      const response = await fetch(`${baseUrl}/poolStats`);
      return await response.json();
    } catch (error) {
      console.error(`Error fetching pool stats for ${poolId}:`, error);
      throw error;
    }
  }

  async getMinerStats(poolId: string, minerAddress: string): Promise<unknown> {
    const baseUrl = this.baseUrls.get(poolId);
    const apiKey = this.apiKeys.get(poolId);
    
    if (!baseUrl) throw new Error(`Unsupported pool: ${poolId}`);

    try {
      const headers: HeadersInit = {};
      if (apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`;
      }

      const response = await fetch(`${baseUrl}/miner/${minerAddress}/currentStats`, {
        headers
      });
      
      return await response.json();
    } catch (error) {
      console.error(`Error fetching miner stats for ${poolId}:`, error);
      throw error;
    }
  }

  async getPayouts(poolId: string, minerAddress: string): Promise<unknown> {
    const baseUrl = this.baseUrls.get(poolId);
    const apiKey = this.apiKeys.get(poolId);
    
    if (!baseUrl) throw new Error(`Unsupported pool: ${poolId}`);

    try {
      const headers: HeadersInit = {};
      if (apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`;
      }

      const response = await fetch(`${baseUrl}/miner/${minerAddress}/payouts`, {
        headers
      });
      
      return await response.json();
    } catch (error) {
      console.error(`Error fetching payouts for ${poolId}:`, error);
      throw error;
    }
  }

  // Simulate real-time data for demo purposes
  async simulateRigData(rigId: string): Promise<Partial<MiningRig>> {
    // Mark parameter as used for linting
    void rigId;
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));
    
    const baseHashrate = 100 + Math.random() * 50;
    const variation = (Math.random() - 0.5) * 10;
    
    return {
      hashrate: Math.max(0, baseHashrate + variation),
      temperature: 65 + Math.random() * 15,
      powerConsumption: 250 + Math.random() * 100,
      profitability: 15 + Math.random() * 10,
      lastUpdate: new Date(),
      status: Math.random() > 0.95 ? 'offline' : 'online'
    };
  }
}

export const miningPoolAPI = new MiningPoolAPI();