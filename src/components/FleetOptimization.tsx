import React, { useState, useEffect } from 'react';
import { Settings, Zap, DollarSign, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { fleetManager } from '../services/fleetManager';
import { aiPredictionService } from '../services/aiPredictionService';

const FleetOptimization: React.FC = () => {
  const [optimization, setOptimization] = useState<{
    recommendations: string[];
    potentialSavings: number;
    efficiencyGain: number;
  }>({ recommendations: [], potentialSavings: 0, efficiencyGain: 0 });
  
  const [profitabilityAnalysis, setProfitabilityAnalysis] = useState<{
    [coin: string]: {
      currentProfitability: number;
      predictedProfitability: number;
      recommendation: string;
    };
  }>({});
  
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadOptimizationData();
  }, []);

  const loadOptimizationData = async () => {
    setLoading(true);
    try {
      // Get fleet optimization recommendations
      const fleetOptimization = fleetManager.optimizeFleet();
      setOptimization(fleetOptimization);

      // Get profitability analysis for different coins
      const coins = ['ETH', 'BTC', 'RVN'];
      const analysisPromises = coins.map(async (coin) => {
        const analysis = await aiPredictionService.analyzeProfitability(coin, 100, 0.12); // 100 MH/s, $0.12/kWh
        return { coin, analysis };
      });

      const analyses = await Promise.all(analysisPromises);
      const analysisMap = analyses.reduce((acc, { coin, analysis }) => {
        acc[coin] = analysis;
        return acc;
      }, {} as typeof profitabilityAnalysis);

      setProfitabilityAnalysis(analysisMap);
    } catch (error) {
      console.error('Failed to load optimization data:', error);
    } finally {
      setLoading(false);
    }
  };

  const OptimizationCard: React.FC<{
    title: string;
    value: string;
    icon: React.ReactNode;
    color: string;
    description: string;
  }> = ({ title, value, icon, color, description }) => (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${color}`}>
          {icon}
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">{value}</div>
          <div className="text-sm text-gray-600">{title}</div>
        </div>
      </div>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );

  const RecommendationItem: React.FC<{ recommendation: string; index: number }> = ({ recommendation, index }) => {
    const isHighPriority = recommendation.includes('Critical') || recommendation.includes('Offline');
    const isMediumPriority = recommendation.includes('Low profitability') || recommendation.includes('High temperature');
    
    let priorityColor = 'text-blue-600 bg-blue-50';
    let priorityIcon = <CheckCircle className="w-5 h-5" />;
    
    if (isHighPriority) {
      priorityColor = 'text-red-600 bg-red-50';
      priorityIcon = <AlertCircle className="w-5 h-5" />;
    } else if (isMediumPriority) {
      priorityColor = 'text-yellow-600 bg-yellow-50';
      priorityIcon = <AlertCircle className="w-5 h-5" />;
    }

    return (
      <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
        <div className={`p-2 rounded-full ${priorityColor}`}>
          {priorityIcon}
        </div>
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <span className="text-sm font-medium text-gray-900">#{index + 1}</span>
            <span className={`text-xs px-2 py-1 rounded-full ${priorityColor} font-medium`}>
              {isHighPriority ? 'HIGH' : isMediumPriority ? 'MEDIUM' : 'LOW'}
            </span>
          </div>
          <p className="text-sm text-gray-700">{recommendation}</p>
        </div>
        <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
          Apply
        </button>
      </div>
    );
  };

  const ProfitabilityCard: React.FC<{ coin: string; data: typeof profitabilityAnalysis[string] }> = ({ coin, data }) => {
    const change = data.predictedProfitability - data.currentProfitability;
    const changePercent = data.currentProfitability > 0 ? (change / data.currentProfitability) * 100 : 0;
    const isPositive = change > 0;

    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
              {coin}
            </div>
            <h3 className="text-lg font-bold text-gray-900">{coin} Mining</h3>
          </div>
          <div className={`flex items-center space-x-1 text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            <TrendingUp className={`w-4 h-4 ${isPositive ? '' : 'rotate-180'}`} />
            <span>{isPositive ? '+' : ''}{changePercent.toFixed(1)}%</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-sm text-gray-600 mb-1">Current Profit/Day</p>
            <p className="text-xl font-bold text-gray-900">${data.currentProfitability.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Predicted Profit/Day</p>
            <p className={`text-xl font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
              ${data.predictedProfitability.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-sm text-gray-700">{data.recommendation}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Fleet Optimization</h2>
          <p className="text-gray-600 mt-1">AI-powered recommendations to maximize efficiency and profitability</p>
        </div>
        <button
          onClick={loadOptimizationData}
          disabled={loading}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          <Settings className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Analyzing...' : 'Refresh Analysis'}</span>
        </button>
      </div>

      {/* Optimization Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <OptimizationCard
          title="Potential Savings"
          value={`$${optimization.potentialSavings.toFixed(2)}/day`}
          icon={<DollarSign className="w-6 h-6 text-white" />}
          color="bg-green-500"
          description="Estimated daily savings from implementing all recommendations"
        />
        <OptimizationCard
          title="Efficiency Gain"
          value={`+${(optimization.efficiencyGain * 100).toFixed(1)}%`}
          icon={<Zap className="w-6 h-6 text-white" />}
          color="bg-yellow-500"
          description="Potential improvement in power efficiency (MH/W)"
        />
        <OptimizationCard
          title="Recommendations"
          value={optimization.recommendations.length.toString()}
          icon={<Settings className="w-6 h-6 text-white" />}
          color="bg-blue-500"
          description="Total optimization recommendations available"
        />
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Optimization Recommendations</h3>
        {optimization.recommendations.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <p className="text-gray-600">Fleet is running optimally - no recommendations at this time</p>
          </div>
        ) : (
          <div className="space-y-4">
            {optimization.recommendations.map((recommendation, index) => (
              <RecommendationItem
                key={index}
                recommendation={recommendation}
                index={index}
              />
            ))}
          </div>
        )}
      </div>

      {/* Profitability Analysis */}
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-4">Coin Profitability Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(profitabilityAnalysis).map(([coin, data]) => (
            <ProfitabilityCard key={coin} coin={coin} data={data} />
          ))}
        </div>
      </div>

      {/* Auto-Optimization Settings */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Auto-Optimization Settings</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900">Automatic Pool Switching</h4>
              <p className="text-sm text-gray-600">Switch to most profitable pool automatically</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900">Temperature-Based Fan Control</h4>
              <p className="text-sm text-gray-600">Automatically adjust fan speeds based on temperature</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900">Power Limit Optimization</h4>
              <p className="text-sm text-gray-600">Optimize power limits for maximum efficiency</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FleetOptimization;