import React from 'react';
import { Package, TrendingUp, Gift } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export const MetricsPanel: React.FC = () => {
  const { state } = useAppContext();

  if (!state.currentUser) {
    return null;
  }

  return (
    <div className="bg-gray-50 py-6 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Saved kg */}
          <div className="bg-white rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-600">Спасено продуктов</span>
              <Package className="text-green-600" size={20} />
            </div>
            <div className="text-3xl font-extrabold text-gray-900 tracking-tight">{state.stats.savedKg}</div>
            <div className="text-xs text-gray-600 mt-1">кг</div>
          </div>

          {/* Disposal savings */}
          <div className="bg-white rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-600">Экономия бюджета</span>
              <TrendingUp className="text-yellow-500" size={20} />
            </div>
            <div className="text-3xl font-extrabold text-gray-900 tracking-tight">
              ₽{(state.stats.disposalSavings / 1000).toFixed(1)}К
            </div>
            <div className="text-xs text-gray-600 mt-1">на утилизации</div>
          </div>

          {/* Bundles */}
          <div className="bg-white rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-600">Собрано наборов</span>
              <Gift className="text-blue-600" size={20} />
            </div>
            <div className="text-3xl font-extrabold text-gray-900 tracking-tight">{state.stats.bundlesDistributed}</div>
            <div className="text-xs text-gray-600 mt-1">продуктовых наборов</div>
          </div>
        </div>
      </div>
    </div>
  );
};
