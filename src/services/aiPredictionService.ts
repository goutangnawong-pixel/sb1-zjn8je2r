import { MarketPrediction } from '../types/mining';

class AIPredictionService {
  private models: Map<string, any> = new Map();
  private marketData: Map<string, number[]> = new Map();

  constructor() {
    // Initialize with some sample historical data
    this.marketData.set('ETH', this.generateHistoricalData(2000, 100));
    this.marketData.set('BTC', this.generateHistoricalData(45000, 5000));
    this.marketData.set('RVN', this.generateHistoricalData(0.05, 0.02));
  }

  private generateHistoricalData(basePrice: number, volatility: number): number[] {
    const data: number[] = [];
    let currentPrice = basePrice;
    
    for (let i = 0; i < 168; i++) { // 7 days of hourly data
      const change = (Math.random() - 0.5) * volatility * 0.1;
      currentPrice = Math.max(0, currentPrice + change);
      data.push(currentPrice);
    }
    
    return data;
  }

  private calculateMovingAverage(data: number[], period: number): number[] {
    const ma: number[] = [];
    for (let i = period - 1; i < data.length; i++) {
      const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
      ma.push(sum / period);
    }
    return ma;
  }

  private calculateRSI(data: number[], period: number = 14): number {
    if (data.length < period + 1) return 50;
    
    const changes = data.slice(1).map((price, i) => price - data[i]);
    const gains = changes.map(change => change > 0 ? change : 0);
    const losses = changes.map(change => change < 0 ? -change : 0);
    
    const avgGain = gains.slice(-period).reduce((a, b) => a + b, 0) / period;
    const avgLoss = losses.slice(-period).reduce((a, b) => a + b, 0) / period;
    
    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return 100 - (100 / (1 + rs));
  }

  private generateTradingSignal(coin: string, currentPrice: number, prediction: number): {
    signal: 'buy' | 'sell' | 'hold';
    confidence: number;
    reasoning: string;
  } {
    const data = this.marketData.get(coin) || [];
    const priceChange = ((prediction - currentPrice) / currentPrice) * 100;
    const rsi = this.calculateRSI(data);
    const ma20 = this.calculateMovingAverage(data, 20);
    const ma50 = this.calculateMovingAverage(data, 50);
    
    let signal: 'buy' | 'sell' | 'hold' = 'hold';
    let confidence = 0.5;
    let reasoning = '';

    if (priceChange > 5 && rsi < 70 && ma20[ma20.length - 1] > ma50[ma50.length - 1]) {
      signal = 'buy';
      confidence = Math.min(0.9, 0.6 + Math.abs(priceChange) / 20);
      reasoning = `Strong upward trend predicted (+${priceChange.toFixed(1)}%). RSI: ${rsi.toFixed(1)}, MA crossover bullish.`;
    } else if (priceChange < -5 && rsi > 30) {
      signal = 'sell';
      confidence = Math.min(0.9, 0.6 + Math.abs(priceChange) / 20);
      reasoning = `Significant downward trend predicted (${priceChange.toFixed(1)}%). RSI: ${rsi.toFixed(1)}, consider taking profits.`;
    } else {
      reasoning = `Sideways movement expected (${priceChange.toFixed(1)}%). RSI: ${rsi.toFixed(1)}, wait for clearer signals.`;
      confidence = 0.4 + Math.random() * 0.2;
    }

    return { signal, confidence, reasoning };
  }

  async getPrediction(coin: string, timeframe: '1h' | '24h' | '7d'): Promise<MarketPrediction> {
    // Simulate AI model processing time
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
    
    const data = this.marketData.get(coin) || [];
    const currentPrice = data[data.length - 1] || 100;
    
    // Simple prediction model (in reality, this would use sophisticated ML models)
    const trend = this.calculateMovingAverage(data.slice(-10), 5);
    const recentTrend = trend[trend.length - 1] - trend[trend.length - 2];
    
    let multiplier = 1;
    switch (timeframe) {
      case '1h': multiplier = 0.1; break;
      case '24h': multiplier = 1; break;
      case '7d': multiplier = 3; break;
    }
    
    const volatility = Math.random() * 0.1 * multiplier;
    const trendFactor = recentTrend * multiplier * 0.5;
    const predictedPrice = currentPrice * (1 + trendFactor + (Math.random() - 0.5) * volatility);
    
    const { signal, confidence, reasoning } = this.generateTradingSignal(coin, currentPrice, predictedPrice);
    
    // Update historical data with current price
    data.push(currentPrice);
    if (data.length > 168) data.shift(); // Keep only last 7 days
    this.marketData.set(coin, data);
    
    return {
      coin,
      currentPrice,
      predictedPrice,
      confidence,
      timeframe,
      signal,
      reasoning
    };
  }

  async getMultiplePredictions(coins: string[]): Promise<MarketPrediction[]> {
    const predictions = await Promise.all(
      coins.map(coin => this.getPrediction(coin, '24h'))
    );
    return predictions;
  }

  async analyzeProfitability(coin: string, hashrate: number, powerCost: number): Promise<{
    currentProfitability: number;
    predictedProfitability: number;
    recommendation: string;
  }> {
    const prediction = await this.getPrediction(coin, '24h');
    const currentProfitability = (prediction.currentPrice * hashrate * 24) - (powerCost * 24);
    const predictedProfitability = (prediction.predictedPrice * hashrate * 24) - (powerCost * 24);
    
    let recommendation = '';
    if (predictedProfitability > currentProfitability * 1.1) {
      recommendation = 'Increase mining allocation - profitability expected to rise';
    } else if (predictedProfitability < currentProfitability * 0.9) {
      recommendation = 'Consider reducing mining or switching coins - profitability may decline';
    } else {
      recommendation = 'Maintain current mining strategy - stable profitability expected';
    }
    
    return {
      currentProfitability,
      predictedProfitability,
      recommendation
    };
  }
}

export const aiPredictionService = new AIPredictionService();