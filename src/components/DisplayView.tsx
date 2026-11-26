import React, { useState, useMemo } from 'react';
import { Plus, Gift, TrendingUp, Activity } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export const DisplayView: React.FC = () => {
  const { state, addDonation } = useAppContext();
  const { shortages, stats, activityLog, currentUser } = state;
  const [notification, setNotification] = useState<string | null>(null);
  const [buyerName, setBuyerName] = useState(currentUser?.name || 'Покупатель');

  const isDirector = currentUser?.portal === 'director';

  const sortedShortages = useMemo(() => {
    return [...shortages].sort((a, b) => b.priority.localeCompare(a.priority));
  }, [shortages]);

  const handleAddDonation = (shortageId: string, shortageName: string) => {
    if (!buyerName.trim()) {
      setNotification('Введите ваше имя');
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    addDonation(shortageId, 1, buyerName);
    setNotification(`Спасибо! Вы помогли собрать ${shortageName}`);
    setTimeout(() => setNotification(null), 3000);
    // keep buyerName
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'border-red-200 bg-red-50';
      case 'medium':
        return 'border-yellow-200 bg-yellow-50';
      default:
        return 'border-green-200 bg-green-50';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high':
        return '🔴 Критичный';
      case 'medium':
        return '🟡 Важный';
      default:
        return '🟢 Обычный';
    }
  };

  const getProgressPercentage = (collected: number, needed: number) => {
    return Math.round((collected / needed) * 100);
  };

  const recentLogs = activityLog.slice(0, 8);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Notification */}
      {notification && (
        <div className="fixed top-24 right-4 bg-green-600 text-white px-6 py-3 rounded-2xl shadow-lg z-50 animate-pulse">
          {notification}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main shortage grid */}
        <div className="lg:col-span-2">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-[#141414] mb-2">
              {isDirector ? 'Аналитика: Добрая полка' : 'Витрина: Добрая полка'}
            </h1>
            <p className="text-gray-600">
              {isDirector
                ? 'Статистика и прозрачность системы благотворительности'
                : 'Помогите собрать продуктовые наборы для нуждающихся'}
            </p>
          </div>

          {/* Buyer name input - only for beneficiaries */}
          {!isDirector && (
            <div className="bg-white rounded-2xl border border-green-200 p-6 mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Как вас зовут? (для анонимной публичной ленты используйте инициалы)
              </label>
              <input
                type="text"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Введите имя или инициалы"
                className="w-full px-4 py-2 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          )}

          {/* Shortage grid - only for beneficiaries */}
          {!isDirector && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sortedShortages.map((shortage) => {
                const percentage = getProgressPercentage(shortage.collectedQuantity, shortage.neededQuantity);
                const isComplete = shortage.collectedQuantity >= shortage.neededQuantity;

                return (
                  <div
                    key={shortage.id}
                    className={`rounded-2xl border-2 p-5 transition-all ${getPriorityColor(shortage.priority)}`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="text-xs font-semibold text-gray-600 uppercase mb-1">
                          {getPriorityLabel(shortage.priority)}
                        </div>
                        <h3 className="font-semibold text-[#141414]">{shortage.name}</h3>
                      </div>
                      {isComplete && (
                        <div className="bg-green-600 text-white px-2 py-1 rounded text-xs font-bold">
                          ✓ Собрано
                        </div>
                      )}
                    </div>

                    {/* Progress bar */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">
                          Собрано {shortage.collectedQuantity} из {shortage.neededQuantity} {shortage.unit}
                        </span>
                        <span className="text-sm font-bold text-[#141414]">{percentage}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            isComplete ? 'bg-green-600' : 'bg-gradient-to-r from-orange-500 to-green-500'
                          }`}
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* Add button */}
                    <button
                      onClick={() => handleAddDonation(shortage.id, shortage.name)}
                      disabled={isComplete}
                      className={`w-full py-2 rounded-2xl font-medium transition-all flex items-center justify-center gap-2 ${
                        isComplete
                          ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                          : 'bg-[#141414] hover:bg-[#2A2A2A] text-white font-semibold'
                      }`}
                    >
                      <Plus size={18} />
                      Добавить в полку (+1 шт)
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Director view - shortage status table */}
          {isDirector && (
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-[#F5F6F8] border-b border-gray-200">
                    <th className="text-left px-6 py-3 font-semibold text-gray-700">Дефицитная позиция</th>
                    <th className="text-center px-6 py-3 font-semibold text-gray-700">Приоритет</th>
                    <th className="text-center px-6 py-3 font-semibold text-gray-700">Собрано</th>
                    <th className="text-center px-6 py-3 font-semibold text-gray-700">Прогресс</th>
                  </tr>
                </thead>
                <tbody>
                  {shortages.map((shortage) => {
                    const percentage = getProgressPercentage(shortage.collectedQuantity, shortage.neededQuantity);
                    return (
                      <tr key={shortage.id} className="border-b border-gray-100 hover:bg-[#F5F6F8]">
                        <td className="px-6 py-3 font-medium text-[#141414]">{shortage.name}</td>
                        <td className="px-6 py-3 text-center">
                          <span className="text-xs font-semibold">{getPriorityLabel(shortage.priority)}</span>
                        </td>
                        <td className="px-6 py-3 text-center text-[#141414] font-medium">
                          {shortage.collectedQuantity}/{shortage.neededQuantity} {shortage.unit}
                        </td>
                        <td className="px-6 py-3">
                          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-orange-500 to-green-500"
                              style={{ width: `${Math.min(percentage, 100)}%` }}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          {/* Stats card */}
          <div className="bg-gradient-to-br from-green-50 to-orange-50 rounded-2xl border border-green-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="text-green-600" size={24} />
              <h2 className="text-lg font-bold text-[#141414]">Эффект работы</h2>
            </div>

            <div className="space-y-3">
              <div>
                <div className="text-sm text-gray-600 mb-1">Спасено продуктов</div>
                <div className="text-2xl font-bold text-green-700">{stats.savedKg} кг</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Сэкономлено на утилизации</div>
                <div className="text-2xl font-bold text-orange-700">₽{stats.disposalSavings.toLocaleString()}</div>
              </div>
              <div className="border-t border-green-200 pt-3">
                <div className="text-sm text-gray-600 mb-1">Собрано наборов</div>
                <div className="text-2xl font-bold text-[#141414]">{stats.bundlesDistributed}</div>
              </div>
            </div>
          </div>

          {/* Activity log */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 bg-[#F5F6F8] border-b border-gray-200 flex items-center gap-2">
              <Activity className="text-blue-600" size={20} />
              <h3 className="font-semibold text-[#141414]">Лента прозрачности</h3>
            </div>

            <div className="max-h-96 overflow-y-auto divide-y divide-gray-200">
              {recentLogs.length > 0 ? (
                recentLogs.map((log) => {
                  const timeAgo = getTimeAgo(log.timestamp);

                  return (
                    <div key={log.id} className="px-6 py-3 hover:bg-[#F5F6F8] transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="mt-1">
                          {log.type === 'transfer' && <div className="w-2 h-2 bg-blue-600 rounded-full" />}
                          {log.type === 'donation' && <div className="w-2 h-2 bg-green-600 rounded-full" />}
                          {log.type === 'bundle_created' && <div className="w-2 h-2 bg-purple-600 rounded-full" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-[#141414]">
                            {log.type === 'transfer' && (
                              <>
                                <span className="font-medium">{log.storeName}</span> передала{' '}
                                <span className="font-medium">{log.itemName}</span>
                              </>
                            )}
                            {log.type === 'donation' && (
                              <>
                                <span className="font-medium">{log.buyerName}</span> добавил(а){' '}
                                <span className="font-medium">{log.itemName}</span>
                              </>
                            )}
                            {log.type === 'bundle_created' && (
                              <>
                                <span className="font-medium text-purple-700">🎁 {log.itemName}</span>
                              </>
                            )}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">{timeAgo}</div>
                        </div>
                        {log.quantity && (
                          <div className="text-sm font-semibold text-[#141414] whitespace-nowrap">
                            +{log.quantity}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="px-6 py-8 text-center text-gray-500">
                  <Gift size={32} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Пока операций нет</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function getTimeAgo(timestamp: string): string {
  const now = new Date();
  const date = new Date(timestamp);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'только что';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} мин назад`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ч назад`;
  const days = Math.floor(hours / 24);
  return `${days} дней назад`;
}
