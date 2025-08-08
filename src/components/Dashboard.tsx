import React, { useState, useEffect } from 'react';
import { Activity, Zap, DollarSign, Thermometer, AlertTriangle, TrendingUp } from 'lucide-react';
import { fleetManager } from '../services/fleetManager';
import { aiPredictionService } from '../services/aiPredictionService';
import { alertService } from '../services/alertService';
import { FleetStats, Alert, MarketPrediction } from '../types/mining';
import RigGrid from './RigGrid';
import AlertPanel from './AlertPanel';
import MarketPredictions from './MarketPredictions';
import FleetOptimization from './FleetOptimization';

const Dashboard: React.FC = () => {
  const [fleetStats, setFleetStats] = useState<FleetStats>({
    totalRigs: 0,
    onlineRigs: 0,
    totalHashrate: 0,
    totalPowerConsumption: 0,
    averageTemperature: 0,
    totalProfitability: 0,
    efficiency: 0
  });
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [predictions, setPredictions] = useState<MarketPrediction[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'rigs' | 'predictions' | 'optimization'>('overview');

  useEffect(() => {
    const updateDashboard = () => {
      setFleetStats(fleetManager.getFleetStats());
      setAlerts(alertService.getAlerts(10));
    };

    const loadPredictions = async () => {
      try {
        const marketPredictions = await aiPredictionService.getMultiplePredictions(['ETH', 'BTC', 'RVN']);
        setPredictions(marketPredictions);
        alertService.checkMarketAlerts(marketPredictions);
      } catch (error) {
        console.error('Failed to load predictions:', error);
      }
    };

    updateDashboard();
    loadPredictions();

    const interval = setInterval(updateDashboard, 5000);
    const predictionInterval = setInterval(loadPredictions, 60000); // Update predictions every minute

    const unsubscribe = alertService.subscribe((alert) => {
      setAlerts(prev => [alert, ...prev.slice(0, 9)]);
    });

    return () => {
      clearInterval(interval);
      clearInterval(predictionInterval);
      unsubscribe();
    };
  }, []);

  const StatCard: React.FC<{
    title: string;
    value: string;
    icon: React.ReactNode;
    color: string;
    trend?: string;
  }> = ({ title, value, icon, color, trend }) => (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {trend && (
            <p className="text-sm text-green-600 mt-1 flex items-center">
              <TrendingUp className="w-4 h-4 mr-1" />
              {trend}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">AI Mining Control Center</h1>
              <p className="text-gray-600 mt-1">Advanced fleet management with AI-powered insights</p>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'overview'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('rigs')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'rigs'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Mining Rigs
              </button>
              <button
                onClick={() => setActiveTab('predictions')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'predictions'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                AI Predictions
              </button>
              <button
                onClick={() => setActiveTab('optimization')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'optimization'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Optimization
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Total Hashrate"
                value={`${fleetStats.totalHashrate.toFixed(1)} MH/s`}
                icon={<Activity className="w-6 h-6 text-white" />}
                color="bg-blue-500"
                trend="+5.2%"
              />
              <StatCard
                title="Power Consumption"
                value={`${fleetStats.totalPowerConsumption.toFixed(0)}W`}
                icon={<Zap className="w-6 h-6 text-white" />}
                color="bg-yellow-500"
              />
              <StatCard
                title="Daily Profit"
                value={`$${fleetStats.totalProfitability.toFixed(2)}`}
                icon={<DollarSign className="w-6 h-6 text-white" />}
                color="bg-green-500"
                trend="+12.8%"
              />
              <StatCard
                title="Avg Temperature"
                value={`${fleetStats.averageTemperature.toFixed(1)}°C`}
                icon={<Thermometer className="w-6 h-6 text-white" />}
                color={fleetStats.averageTemperature > 80 ? "bg-red-500" : "bg-blue-500"}
              />
            </div>

            {/* Fleet Status */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Fleet Status</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">{fleetStats.onlineRigs}</div>
                  <div className="text-sm text-gray-600">Online Rigs</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-400">{fleetStats.totalRigs - fleetStats.onlineRigs}</div>
                  <div className="text-sm text-gray-600">Offline Rigs</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">{(fleetStats.efficiency * 1000).toFixed(1)}</div>
                  <div className="text-sm text-gray-600">Efficiency (MH/kW)</div>
                </div>
              </div>
            </div>

            {/* Alerts */}
            <AlertPanel alerts={alerts} />
          </div>
        )}

        {activeTab === 'rigs' && <RigGrid />}
        {activeTab === 'predictions' && <MarketPredictions predictions={predictions} />}
        {activeTab === 'optimization' && <FleetOptimization />}
      </div>
    </div>
  );
};

export default Dashboard;