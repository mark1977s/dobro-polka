import React, { useState } from 'react';
import { Package, MapPin, Send, AlertCircle, TrendingUp, BarChart3 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

type FilterType = 'all' | 'urgent' | 'soon' | 'stock';

interface DirectorMetrics {
  monthlyListings: string | number;
  costPerKg: string | number;
  disposalCost: string | number;
  savingPercentage: number;
}

export const StoreDirectorView: React.FC = () => {
  const { state, transferProductToShelf } = useAppContext();
  const { products, stores, stats } = state;
  const [filter, setFilter] = useState<FilterType>('all');
  const [chatInput, setChatInput] = useState('');
  const [calculatorOpen, setCalculatorOpen] = useState(false);

  const [directorMetrics, setDirectorMetrics] = useState<DirectorMetrics>({
    monthlyListings: '150',
    costPerKg: '180',
    disposalCost: '50',
    savingPercentage: 60,
  });

  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    {
      role: 'assistant',
      content: 'Привет! Я ваш ИИ-помощник директора. Я помогу вам оптимизировать работу с товарами. Что нужно?',
    },
  ]);

  const getExpiryStatus = (expiryDays: number) => {
    if (expiryDays === 0) return { label: 'Истекает сегодня', color: 'bg-red-100 text-red-800', category: 'urgent' };
    if (expiryDays === 1) return { label: 'Завтра', color: 'bg-orange-100 text-orange-800', category: 'urgent' };
    if (expiryDays <= 3) return { label: `${expiryDays} дня`, color: 'bg-yellow-100 text-yellow-800', category: 'soon' };
    return { label: `${expiryDays} дней`, color: 'bg-green-100 text-green-800', category: 'stock' };
  };

  const getFilteredProducts = (storeProducts: typeof products) => {
    return storeProducts.filter((product) => {
      if (filter === 'all') return true;
      const status = getExpiryStatus(product.expiryDays);
      return status.category === filter;
    });
  };

  const productsByStore = stores.map((store) => ({
    store,
    products: products.filter((p) => p.storeId === store.id),
  }));

  const calculateEfficiency = () => {
    const listings = Number(directorMetrics.monthlyListings) || 0;
    const costPerKg = Number(directorMetrics.costPerKg) || 0;
    const disposalCost = Number(directorMetrics.disposalCost) || 0;

    const monthlyDisposalCost = listings * disposalCost;
    const taxSavings = listings * costPerKg * 0.03;
    const totalSavings = monthlyDisposalCost + taxSavings;
    const bundleEquivalent = Math.floor((listings * directorMetrics.savingPercentage) / 100 / 3);

    return {
      monthlyDisposalCost,
      taxSavings,
      totalSavings,
      bundleEquivalent,
    };
  };

  const handleSendChatMessage = () => {
    if (!chatInput.trim()) return;

    setChatMessages((prev) => [...prev, { role: 'user', content: chatInput }]);

    // Simulated AI response based on intent
    let response = 'Понял вас.';

    if (chatInput.toLowerCase().includes('анализ')) {
      const expiring = products.filter((p) => p.expiryDays <= 1);
      response = `Товары, требующие срочной обработки (горят сегодня-завтра): ${expiring.length} позиций. Рекомендую передать их на Добрую полку прямо сейчас.`;
    } else if (chatInput.toLowerCase().includes('горит')) {
      const urgent = products.filter((p) => p.expiryDays <= 1);
      response = `В ближайшие 24 часа горят: ${urgent.map((p) => p.name).join(', ')}. Общий вес: ~${urgent.length * 5} кг.`;
    } else if (chatInput.toLowerCase().includes('отчет')) {
      response = `Отчет для регионального менеджера: Спасено продуктов: ${stats.savedKg} кг, Сэкономлено на утилизации: ₽${stats.disposalSavings}, Формировано наборов: ${stats.bundlesDistributed}.`;
    } else {
      response = `На основе текущих данных: всего товаров ${products.length}, спешных ${products.filter((p) => p.expiryDays <= 1).length}. Как я могу вам помочь?`;
    }

    setChatMessages((prev) => [...prev, { role: 'assistant', content: response }]);
    setChatInput('');
  };

  const efficiency = calculateEfficiency();

  const quickActions = [
    { text: 'Анализировать остатки и собрать наборы', action: 'analyze' },
    { text: 'Что горит в ближайшие 24 часа?', action: 'urgent' },
    { text: 'Сформировать отчёт для регионального менеджера', action: 'report' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Main products section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Filter tabs */}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-2xl font-medium transition-all ${
                filter === 'all'
                  ? 'bg-green-600 text-white shadow-[0_4px_20px_rgba(0,0,0,0.04)]'
                  : 'bg-[#F5F6F8] text-gray-700 hover:bg-gray-200'
              }`}
            >
              Все товары
            </button>
            <button
              onClick={() => setFilter('urgent')}
              className={`px-4 py-2 rounded-2xl font-medium transition-all ${
                filter === 'urgent'
                  ? 'bg-red-600 text-white shadow-[0_4px_20px_rgba(0,0,0,0.04)]'
                  : 'bg-[#F5F6F8] text-gray-700 hover:bg-gray-200'
              }`}
            >
              🔥 Горит (0–1 день)
            </button>
            <button
              onClick={() => setFilter('soon')}
              className={`px-4 py-2 rounded-2xl font-medium transition-all ${
                filter === 'soon'
                  ? 'bg-yellow-600 text-white shadow-[0_4px_20px_rgba(0,0,0,0.04)]'
                  : 'bg-[#F5F6F8] text-gray-700 hover:bg-gray-200'
              }`}
            >
              ⏰ 2–3 дня
            </button>
            <button
              onClick={() => setFilter('stock')}
              className={`px-4 py-2 rounded-2xl font-medium transition-all ${
                filter === 'stock'
                  ? 'bg-green-600 text-white shadow-[0_4px_20px_rgba(0,0,0,0.04)]'
                  : 'bg-[#F5F6F8] text-gray-700 hover:bg-gray-200'
              }`}
            >
              📦 В запасе
            </button>
          </div>

          {/* Products by store */}
          {productsByStore.map(({ store, products: storeProducts }) => {
            const filteredProducts = getFilteredProducts(storeProducts);

            return (
              <div key={store.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <div className="bg-green-50 px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-[#141414]">{store.name}</h3>
                  <div className="flex gap-4 mt-2 text-sm text-gray-700">
                    <div className="flex items-center gap-1">
                      <MapPin size={16} />
                      {store.address}
                    </div>
                    <div>Часы: {store.workHours}</div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 bg-[#F5F6F8]">
                        <th className="text-left px-6 py-3 font-semibold text-gray-700">Товар</th>
                        <th className="text-left px-6 py-3 font-semibold text-gray-700">Категория</th>
                        <th className="text-center px-6 py-3 font-semibold text-gray-700">Кол-во</th>
                        <th className="text-center px-6 py-3 font-semibold text-gray-700">Срок</th>
                        <th className="text-center px-6 py-3 font-semibold text-gray-700">Действие</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((product) => {
                        const expiryStatus = getExpiryStatus(product.expiryDays);
                        const canTransfer = product.expiryDays > 0;

                        return (
                          <tr key={product.id} className="border-b border-gray-100 hover:bg-[#F5F6F8]">
                            <td className="px-6 py-4 font-medium text-[#141414]">{product.name}</td>
                            <td className="px-6 py-4 text-gray-600">{product.category}</td>
                            <td className="px-6 py-4 text-center text-[#141414] font-medium">
                              {product.quantity} {product.unit}
                            </td>
                            <td className="px-6 py-4 text-center">
                              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${expiryStatus.color}`}>
                                {expiryStatus.label}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-center">
                              {canTransfer ? (
                                <button
                                  onClick={() => transferProductToShelf(product.id, product.quantity)}
                                  className="px-3 py-1 bg-[#141414] hover:bg-[#2A2A2A] text-white font-semibold rounded font-medium text-xs transition-colors"
                                >
                                  Передать полку
                                </button>
                              ) : (
                                <button
                                  disabled
                                  className="px-3 py-1 bg-gray-300 text-gray-600 rounded font-medium text-xs cursor-not-allowed flex items-center gap-1 justify-center"
                                  title="Только утилизация"
                                >
                                  <AlertCircle size={14} />
                                  Просрочка
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {filteredProducts.length === 0 && (
                  <div className="px-6 py-8 text-center text-gray-500">
                    <Package size={32} className="mx-auto mb-2 opacity-50" />
                    <p>Нет товаров в этой категории</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          {/* Efficiency Calculator */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <button
              onClick={() => setCalculatorOpen(!calculatorOpen)}
              className="w-full px-6 py-4 bg-gradient-to-r from-green-50 to-orange-50 border-b border-gray-200 flex items-center justify-between hover:bg-gradient-to-r hover:from-green-100 hover:to-orange-100 transition-colors"
            >
              <div className="flex items-center gap-2">
                <TrendingUp className="text-green-600" size={20} />
                <span className="font-semibold text-[#141414]">Калькулятор директора</span>
              </div>
              <span className="text-gray-600">{calculatorOpen ? '−' : '+'}</span>
            </button>

            {calculatorOpen && (
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Объём списаний (кг/мес)
                  </label>
                  <input
                    type="number"
                    value={directorMetrics.monthlyListings}
                    onChange={(e) => {
                      const val = e.target.value.replace(/^0+(?=\d)/, '');
                      setDirectorMetrics({ ...directorMetrics, monthlyListings: val });
                    }}
                    onBlur={(e) => {
                      if (e.target.value === '') {
                        setDirectorMetrics({ ...directorMetrics, monthlyListings: 0 });
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Средняя себестоимость (₽/кг)
                  </label>
                  <input
                    type="number"
                    value={directorMetrics.costPerKg}
                    onChange={(e) => {
                      const val = e.target.value.replace(/^0+(?=\d)/, '');
                      setDirectorMetrics({ ...directorMetrics, costPerKg: val });
                    }}
                    onBlur={(e) => {
                      if (e.target.value === '') {
                        setDirectorMetrics({ ...directorMetrics, costPerKg: 0 });
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Стоимость утилизации (₽/кг)
                  </label>
                  <input
                    type="number"
                    value={directorMetrics.disposalCost}
                    onChange={(e) => {
                      const val = e.target.value.replace(/^0+(?=\d)/, '');
                      setDirectorMetrics({ ...directorMetrics, disposalCost: val });
                    }}
                    onBlur={(e) => {
                      if (e.target.value === '') {
                        setDirectorMetrics({ ...directorMetrics, disposalCost: 0 });
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Доля спасения через Добрую полку (%)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={directorMetrics.savingPercentage}
                    onChange={(e) =>
                      setDirectorMetrics({ ...directorMetrics, savingPercentage: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                  <div className="text-sm text-gray-600 mt-1 text-center">{directorMetrics.savingPercentage}%</div>
                </div>

                <div className="bg-green-50 rounded-2xl p-4 space-y-2 border border-green-200 mt-4">
                  <div className="text-xs text-gray-600">Эффект за месяц:</div>
                  <div className="text-sm font-semibold text-[#141414]">
                    Экономия: ₽{efficiency.monthlyDisposalCost.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-700">+ ₽{efficiency.taxSavings.toLocaleString()} налоговая выгода</div>
                  <div className="text-xs text-gray-500 mt-2 pt-2 border-t border-green-200">
                    Эквивалент: ~{efficiency.bundleEquivalent} продуктовых наборов
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* AI Assistant */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col h-96">
            <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-purple-50 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="text-blue-600" size={20} />
                <span className="font-semibold text-[#141414]">ИИ-помощник</span>
              </div>
              <span className="text-xs text-gray-600">Claude API</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F5F6F8]">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs px-3 py-2 rounded-2xl text-sm ${
                      msg.role === 'user'
                        ? 'bg-green-600 text-white rounded-br-none'
                        : 'bg-white text-[#141414] border border-gray-200 rounded-bl-none'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 bg-white border-t border-gray-200 space-y-2">
              <div className="flex gap-2 text-xs mb-2">
                {quickActions.map((action, idx) => (
                  <button
                    key={idx}
                    onClick={() => setChatInput(action.text)}
                    className="px-2 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded text-xs font-medium"
                  >
                    {action.text}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendChatMessage()}
                  placeholder="Введите вопрос..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
                <button
                  onClick={handleSendChatMessage}
                  className="px-3 py-2 bg-[#FFDD2D] hover:bg-[#F5D018] text-[#141414] font-semibold rounded-2xl transition-colors"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
