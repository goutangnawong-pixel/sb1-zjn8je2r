import React, { useState, useEffect } from 'react';
import { Activity, Thermometer, Zap, DollarSign, Wifi, WifiOff, Settings } from 'lucide-react';
import { fleetManager } from '../services/fleetManager';
import { MiningRig } from '../types/mining';

const RigGrid: React.FC = () => {
  const [rigs, setRigs] = useState<MiningRig[]>([]);
  const [selectedRig, setSelectedRig] = useState<MiningRig | null>(null);

  useEffect(() => {
    const updateRigs = () => {
      setRigs(fleetManager.getRigs());
    };

    updateRigs();
    const interval = setInterval(updateRigs, 5000);

    return () => clearInterval(interval);
  }, []);

  const RigCard: React.FC<{ rig: MiningRig }> = ({ rig }) => {
    const statusColor = {
      online: 'bg-green-500',
      offline: 'bg-red-500',
      error: 'bg-yellow-500'
    }[rig.status];

    const statusIcon = rig.status === 'online' ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />;

    return (
      <div 
        className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow cursor-pointer"
        onClick={() => setSelectedRig(rig)}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">{rig.name}</h3>
          <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-white text-sm ${statusColor}`}>
            {statusIcon}
            <span className="capitalize">{rig.status}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-blue-500" />
            <div>
              <div className="text-sm text-gray-600">Hashrate</div>
              <div className="font-semibold">{rig.hashrate.toFixed(1)} MH/s</div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Thermometer className="w-5 h-5 text-red-500" />
            <div>
              <div className="text-sm text-gray-600">Temperature</div>
              <div className="font-semibold">{rig.temperature}°C</div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            <div>
              <div className="text-sm text-gray-600">Power</div>
              <div className="font-semibold">{rig.powerConsumption}W</div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <DollarSign className="w-5 h-5 text-green-500" />
            <div>
              <div className="text-sm text-gray-600">Profit/Day</div>
              <div className="font-semibold">${rig.profitability.toFixed(2)}</div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Pool: {rig.pool}</span>
          <span>GPUs: {rig.gpus.length}</span>
        </div>

        <div className="mt-4 bg-gray-50 rounded-lg p-3">
          <div className="text-xs text-gray-500 mb-2">GPU Overview</div>
          <div className="space-y-1">
            {rig.gpus.slice(0, 2).map((gpu, index) => (
              <div key={gpu.id} className="flex justify-between text-sm">
                <span>{gpu.model}</span>
                <span className="text-gray-600">{gpu.hashrate.toFixed(1)} MH/s</span>
              </div>
            ))}
            {rig.gpus.length > 2 && (
              <div className="text-xs text-gray-500">+{rig.gpus.length - 2} more GPUs</div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const RigDetailModal: React.FC<{ rig: MiningRig; onClose: () => void }> = ({ rig, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">{rig.name}</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Rig Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Activity className="w-5 h-5 text-blue-500" />
                <span className="text-sm font-medium text-blue-700">Hashrate</span>
              </div>
              <div className="text-2xl font-bold text-blue-900">{rig.hashrate.toFixed(1)} MH/s</div>
            </div>
            <div className="bg-red-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Thermometer className="w-5 h-5 text-red-500" />
                <span className="text-sm font-medium text-red-700">Temperature</span>
              </div>
              <div className="text-2xl font-bold text-red-900">{rig.temperature}°C</div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Zap className="w-5 h-5 text-yellow-500" />
                <span className="text-sm font-medium text-yellow-700">Power</span>
              </div>
              <div className="text-2xl font-bold text-yellow-900">{rig.powerConsumption}W</div>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <DollarSign className="w-5 h-5 text-green-500" />
                <span className="text-sm font-medium text-green-700">Daily Profit</span>
              </div>
              <div className="text-2xl font-bold text-green-900">${rig.profitability.toFixed(2)}</div>
            </div>
          </div>

          {/* GPU Details */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">GPU Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rig.gpus.map((gpu) => (
                <div key={gpu.id} className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">{gpu.model}</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Hashrate:</span>
                      <span className="font-medium">{gpu.hashrate.toFixed(1)} MH/s</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Temperature:</span>
                      <span className={`font-medium ${gpu.temperature > 85 ? 'text-red-600' : 'text-gray-900'}`}>
                        {gpu.temperature}°C
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Fan Speed:</span>
                      <span className="font-medium">{gpu.fanSpeed}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Power Draw:</span>
                      <span className="font-medium">{gpu.powerDraw}W</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Memory Usage:</span>
                      <span className="font-medium">{gpu.memoryUsage}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex space-x-4 pt-4 border-t border-gray-200">
            <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Settings className="w-4 h-4" />
              <span>Configure</span>
            </button>
            <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
              Restart Mining
            </button>
            <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
              View Logs
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Mining Rigs</h2>
        <div className="text-sm text-gray-600">
          {rigs.filter(r => r.status === 'online').length} of {rigs.length} rigs online
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rigs.map((rig) => (
          <RigCard key={rig.id} rig={rig} />
        ))}
      </div>

      {selectedRig && (
        <RigDetailModal
          rig={selectedRig}
          onClose={() => setSelectedRig(null)}
        />
      )}
    </div>
  );
};

export default RigGrid;