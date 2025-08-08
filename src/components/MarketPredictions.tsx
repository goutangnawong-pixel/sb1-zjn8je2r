import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Minus, Brain, DollarSign, Clock } from 'lucide-react';
import { MarketPrediction } from '../types/mining';
import { aiPredictionService } from '../services/aiPredictionService';

interface MarketPredictionsProps {
  predictions: MarketPrediction[];
}

const MarketPredictions: React.FC<MarketPredictionsProps> = ({ predictions: initialPredictions }) => {
  const [predictions, setPredictions] = useState<MarketPrediction[]>(initialPredictions);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'1h' | '24h' | '7d'>('24h');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setPredictions(initialPredictions);
  }, [initialPredictions]);

  const refreshPredictions = async () => {
    setLoading(true);
    try {
      const coins = predictions.map(p => p.coin);
      const newPredictions = await Promise.all(
        coins.map(coin => aiPredictionService.getPrediction(coin, selectedTimeframe))
      );
      setPredictions(newPredictions);
    } catch (error) {
      console.error('Failed to refresh predictions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSignalColor = (signal: MarketPrediction['signal']) => {
    switch (signal) {
      case 'buy': return 'text-green-600 bg-green-50';
      case 'sell': return 'text-red-600 bg-red-50';
      case 'hold': return 'text-gray-600 bg-gray-50';
    }
  };

  const getSignalIcon = (signal: MarketPrediction['signal']) => {
    switch (signal) {
      case 'buy': return <TrendingUp className="w-4 h-4" />;
      case 'sell': return <TrendingDown className="w-4 h-4" />;
      case 'hold': return <Minus className="w-4 h-4" />;
    }
  };

  const getPriceChangeColor = (current: number, predicted: number) => {
    const change = ((predicted - current) / current) * 100;
    if (change > 2) return 'text-green-600';
    if (change < -2) return 'text-red-600';
    return 'text-gray-600';
  };

  const PredictionCard: React.FC<{ prediction: MarketPrediction }> = ({ prediction }) => {
    const priceChange = ((prediction.predictedPrice - prediction.currentPrice) / prediction.currentPrice) * 100;
    const confidenceColor = prediction.confidence > 0.7 ? 'text-green-600' : prediction.confidence > 0.5 ? 'text-yellow-600' : 'text-red-600';

    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
              {prediction.coin}
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">{prediction.coin}</h3>
              <p className="text-sm text-gray-600">{prediction.timeframe} prediction</p>
            </div>
          </div>
          <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${getSignalColor(prediction.signal)}`}>
            {getSignalIcon(prediction.signal)}
            <span className="uppercase">{prediction.signal}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-sm text-gray-600 mb-1">Current Price</p>
            <p className="text-xl font-bold text-gray-900">${prediction.currentPrice.toFixed(4)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Predicted Price</p>
            <p className={`text-xl font-bold ${getPriceChangeColor(prediction.currentPrice, prediction.predictedPrice)}`}>
              ${prediction.predictedPrice.toFixed(4)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Price Change:</span>
            <span className={`text-sm font-medium ${getPriceChangeColor(prediction.currentPrice, prediction.predictedPrice)}`}>
              {priceChange > 0 ? '+' : ''}{priceChange.toFixed(2)}%
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Brain className="w-4 h-4 text-gray-400" />
            <span className={`text-sm font-medium ${confidenceColor}`}>
              {(prediction.confidence * 100).toFixed(0)}% confidence
            </span>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-sm text-gray-700">{prediction.reasoning}</p>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
            View Analysis
          </button>
          <button className="text-sm text-gray-600 hover:text-gray-800">
            Set Alert
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">AI Market Predictions</h2>
          <p className="text-gray-600 mt-1">Advanced machine learning models analyzing market trends</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex bg-gray-100 rounded-lg p-1">
            {(['1h', '24h', '7d'] as const).map((timeframe) => (
              <button
                key={timeframe}
                onClick={() => setSelectedTimeframe(timeframe)}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  selectedTimeframe === timeframe
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {timeframe}
              </button>
            ))}
          </div>
          <button
            onClick={refreshPredictions}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Brain className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Analyzing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {predictions.length === 0 ? (
        <div className="text-center py-12">
          <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600">Loading AI predictions...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {predictions.map((prediction) => (
            <PredictionCard key={prediction.coin} prediction={prediction} />
          ))}
        </div>
      )}

      {/* Market Summary */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Market Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {predictions.filter(p => p.signal === 'buy').length}
            </div>
            <div className="text-sm text-gray-600">Buy Signals</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {predictions.filter(p => p.signal === 'sell').length}
            </div>
            <div className="text-sm text-gray-600">Sell Signals</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-600">
              {predictions.filter(p => p.signal === 'hold').length}
            </div>
            <div className="text-sm text-gray-600">Hold Signals</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketPredictions;