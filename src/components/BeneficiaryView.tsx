import React, { useState, useEffect, useMemo } from 'react';
import { MapPin, Package, Clock, QrCode, CheckCircle, ChefHat, Download } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { generateQRCodeSVG, generateCityMapSVG } from '../utils/svgGenerators';

export const BeneficiaryView: React.FC = () => {
  const { state } = useAppContext();
  const { stores, bundles } = state;

  interface StoreWithDistance {
    id: string;
    name: string;
    address: string;
    distance: number;
    availableBundles: number;
  }

  interface Reservation {
    bundleId: string;
    code: string;
    expiresAt: Date;
    timeRemaining: string;
  }

  interface CertificateCart {
    amount: number;
    category: 'family' | 'senior' | 'gluten-free' | 'sugar-free';
    selectedBundles: Array<{ bundleId: string; quantity: number }>;
    totalCost: number;
    discount: number;
    remaining: number;
  }

  interface Recipe {
    name: string;
    servings: number;
    ingredients: Array<{ name: string; quantity: string }>;
    steps: string[];
  }

  const [selectedStore, setSelectedStore] = useState<string | null>(null);
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<string>('');
  const [certificateAmount, setCertificateAmount] = useState<number>(1500);
  const [certificateCategory, setCertificateCategory] = useState<'family' | 'senior' | 'gluten-free' | 'sugar-free'>('family');
  const [certificateCart, setCertificateCart] = useState<CertificateCart | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [activeTab, setActiveTab] = useState<'stores' | 'certificate' | 'recipes'>('stores');

  // Calculate stores with distance
  const storesWithDistance = useMemo((): Array<StoreWithDistance> => {
    return stores.map((store) => ({
      ...store,
      distance: Math.floor(Math.random() * 15) + 0.5, // Simulated distance 0.5-15.5 km
      availableBundles: bundles.filter((b) => b.status === 'available').length,
    }));
  }, [stores, bundles]);

  // Sort by distance
  const sortedStores = useMemo(() => {
    return [...storesWithDistance].sort((a, b) => a.distance - b.distance);
  }, [storesWithDistance]);

  // Timer countdown
  useEffect(() => {
    if (!reservation) return;

    const interval = setInterval(() => {
      const now = new Date();
      const diff = reservation.expiresAt.getTime() - now.getTime();

      if (diff <= 0) {
        setReservation(null);
        setTimeRemaining('');
        clearInterval(interval);
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeRemaining(
          `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
        );
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [reservation]);

  const handleReserveBundle = (bundleId: string) => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours

    setReservation({
      bundleId,
      code,
      expiresAt,
      timeRemaining: '02:00:00',
    });
    setTimeRemaining('02:00:00');
  };

  const generateRecipes = (bundleId: string) => {
    const bundle = bundles.find((b) => b.id === bundleId);
    if (!bundle) return;

    const generatedRecipes: Recipe[] = [
      {
        name: 'Каша гречневая с овощами и маслом',
        servings: 2,
        ingredients: [
          { name: 'Гречневая крупа', quantity: '1 стакан' },
          { name: 'Помидоры свежие', quantity: '2 шт' },
          { name: 'Масло растительное', quantity: '2 ст.л.' },
          { name: 'Вода', quantity: '2 стакана' },
        ],
        steps: [
          'Промойте гречку и высыпьте в кастрюлю',
          'Добавьте 2 стакана воды и доведите до кипения',
          'Убавьте огонь и варите 15 минут до готовности',
          'Нарежьте помидоры, обогатите ими готовую кашу',
          'Добавьте масло и перемешайте',
          'Подавайте горячей',
        ],
      },
      {
        name: 'Простой куриный суп с хлебом',
        servings: 3,
        ingredients: [
          { name: 'Курица охлаждённая', quantity: '300 г' },
          { name: 'Вода', quantity: '1 л' },
          { name: 'Хлеб', quantity: '2 ломтика' },
          { name: 'Соль и специи', quantity: 'по вкусу' },
        ],
        steps: [
          'Нарежьте курицу на куски',
          'Вскипятите воду в кастрюле',
          'Положите мясо и варите 30-40 минут',
          'Нарежьте хлеб кубиками',
          'Высушите хлеб на сковороде до сухариков',
          'Подавайте суп с сухариками',
        ],
      },
      {
        name: 'Завтрак: каша молочная с булкой и маслом',
        servings: 2,
        ingredients: [
          { name: 'Каша гречневая', quantity: '0.5 стакана' },
          { name: 'Молоко', quantity: '1 стакан' },
          { name: 'Булочка/хлеб', quantity: '1 шт' },
          { name: 'Масло растительное', quantity: '1 ст.л.' },
        ],
        steps: [
          'Сварите гречку в молоке 15 минут',
          'Нарежьте булочку',
          'Слегка подрумяньте на сковороде с маслом',
          'Подавайте кашу горячей с булочкой',
        ],
      },
    ];

    setRecipes(generatedRecipes);
  };

  const handlePlanCertificate = () => {
    // Simple algorithm to suggest bundles based on certificate amount and category
    const selectedBundles = bundles
      .filter((b) => b.status === 'available')
      .slice(0, certificateAmount > 2500 ? 2 : 1)
      .map((b) => ({ bundleId: b.id, quantity: 1 }));

    const estimatedCost = selectedBundles.length * 800; // ~800₽ per bundle
    const discount = Math.floor(estimatedCost * 0.15); // 15% "Vyrucha" discount
    const totalCost = estimatedCost - discount;

    setCertificateCart({
      amount: certificateAmount,
      category: certificateCategory,
      selectedBundles,
      totalCost,
      discount,
      remaining: certificateAmount - totalCost,
    });
  };

  const getBundleExpiry = (bundle: { items: Array<{ productId: string; quantity: number }> }) => {
    const products = state.products;
    const expiryDays = Math.min(
      ...bundle.items.map((item) => {
        const product = products.find((p) => p.id === item.productId);
        return product?.expiryDays ?? 999;
      })
    );
    return expiryDays;
  };

  const getBundleWeight = (bundle: { items: Array<{ productId: string; quantity: number }> }) => {
    return bundle.items.length * 0.5; // Simplified: 0.5kg per item
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Кабинет благополучателя</h1>
      <p className="text-gray-600 mb-6">Получайте продуктовые наборы и планируйте питание</p>

      {/* Tab navigation */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('stores')}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            activeTab === 'stores'
              ? 'bg-green-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Выберите магазин
        </button>
        <button
          onClick={() => setActiveTab('certificate')}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            activeTab === 'certificate'
              ? 'bg-green-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Социальный сертификат
        </button>
        <button
          onClick={() => setActiveTab('recipes')}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            activeTab === 'recipes'
              ? 'bg-green-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Рецепты
        </button>
      </div>

      {/* Store Selection Tab */}
      {activeTab === 'stores' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Stores list */}
          <div className="lg:col-span-1 space-y-3">
            <h2 className="font-bold text-gray-900 mb-4">Магазины поблизости</h2>
            {sortedStores.map((store) => (
              <button
                key={store.id}
                onClick={() => setSelectedStore(store.id)}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                  selectedStore === store.id
                    ? 'border-green-600 bg-green-50'
                    : 'border-gray-200 bg-white hover:border-green-300'
                }`}
              >
                <div className="font-semibold text-gray-900">{store.name}</div>
                <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                  <MapPin size={14} />
                  {store.distance} км
                </div>
                <div className="text-sm text-green-700 font-medium mt-1">
                  {store.availableBundles} наборов доступно
                </div>
              </button>
            ))}
          </div>

          {/* Bundle cards for selected store */}
          <div className="lg:col-span-2 space-y-4">
            {selectedStore ? (
              <>
                <h2 className="font-bold text-gray-900 mb-4">Доступные наборы</h2>
                {bundles.filter((b) => b.status === 'available').length > 0 ? (
                  <div className="space-y-4">
                    {bundles
                      .filter((b) => b.status === 'available')
                      .map((bundle) => {
                        const expiry = getBundleExpiry(bundle);
                        const weight = getBundleWeight(bundle);

                        return (
                          <div
                            key={bundle.id}
                            className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow"
                          >
                            <div className="flex items-start justify-between mb-4">
                              <div>
                                <h3 className="text-lg font-semibold text-gray-900">{bundle.name}</h3>
                                <p className="text-sm text-gray-600 mt-1">{bundle.description}</p>
                              </div>
                            </div>

                            {/* Composition */}
                            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                              <div className="text-sm font-semibold text-gray-700 mb-2">Состав:</div>
                              <div className="text-sm text-gray-600 space-y-1">
                                {bundle.items.map((item, idx) => {
                                  const product = state.products.find((p) => p.id === item.productId);
                                  return (
                                    <div key={idx}>
                                      • {product?.name} ({item.quantity} {product?.unit})
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Stats */}
                            <div className="flex gap-4 mb-4 text-sm">
                              <div className="flex items-center gap-1 text-gray-700">
                                <Package size={16} />
                                <span>{weight.toFixed(1)} кг</span>
                              </div>
                              <div
                                className={`flex items-center gap-1 ${
                                  expiry <= 1 ? 'text-red-700' : 'text-green-700'
                                }`}
                              >
                                <Clock size={16} />
                                <span>{expiry} дн</span>
                              </div>
                            </div>

                            {/* Action buttons */}
                            {!reservation || reservation.bundleId !== bundle.id ? (
                              <button
                                onClick={() => handleReserveBundle(bundle.id)}
                                className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                              >
                                Забронировать на 2 часа
                              </button>
                            ) : (
                              <button
                                onClick={() => generateRecipes(bundle.id)}
                                className="w-full px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                              >
                                <ChefHat size={18} />
                                Просмотреть рецепты
                              </button>
                            )}
                          </div>
                        );
                      })}
                  </div>
                ) : (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                    <p className="text-blue-700">Нет доступных наборов в этом магазине</p>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                <p className="text-gray-600">Выберите магазин слева, чтобы увидеть доступные наборы</p>
              </div>
            )}

            {/* Reservation card */}
            {reservation && (
              <div className="bg-white rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.04)] border-2 border-yellow-400 p-8 mt-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-extrabold text-gray-900">Бронь активна!</h3>
                  <div className="text-4xl font-extrabold text-red-600 font-mono tracking-wide">{timeRemaining}</div>
                </div>

                {/* QR Code SVG */}
                <div className="bg-gray-50 rounded-2xl p-6 mb-6 flex flex-col items-center">
                  <div
                    className="mb-4"
                    dangerouslySetInnerHTML={{ __html: generateQRCodeSVG(reservation.code, 180) }}
                  />
                  <p className="text-sm font-semibold text-gray-600">QR-код для сканирования на кассе</p>
                </div>

                {/* Pickup code */}
                <div className="bg-yellow-50 rounded-2xl p-6 mb-6 text-center border-2 border-yellow-200">
                  <div className="text-sm font-semibold text-gray-600 mb-2">Код получения</div>
                  <div className="text-5xl font-extrabold text-gray-900 font-mono tracking-widest">
                    {reservation.code}
                  </div>
                  <p className="text-xs text-gray-600 mt-3">Скажите этот код на кассе или отсканируйте QR</p>
                </div>

                {/* Confirm button */}
                <button className="w-full px-6 py-4 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-extrabold rounded-2xl transition-all shadow-[0_2px_8px_rgba(255,221,45,0.3)] hover:shadow-[0_4px_16px_rgba(255,221,45,0.4)] flex items-center justify-center gap-2">
                  <CheckCircle size={20} />
                  Подтвердить получение
                </button>

                <p className="text-xs text-gray-600 text-center mt-4 leading-relaxed">
                  Набор зарезервирован на 2 часа. Приходите в магазин с этим кодом или QR-кодом. При получении нажмите кнопку выше.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Social Certificate Tab */}
      {activeTab === 'certificate' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Certificate planner */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="font-bold text-gray-900 mb-4">Планировщик корзины</h2>

            <div className="space-y-4">
              {/* Certificate amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Номинал сертификата
                </label>
                <select
                  value={certificateAmount}
                  onChange={(e) => setCertificateAmount(Number(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value={1500}>1 500 ₽</option>
                  <option value={3000}>3 000 ₽</option>
                  <option value={5000}>5 000 ₽</option>
                  <option value={10000}>10 000 ₽</option>
                </select>
              </div>

              {/* Category selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Категория / Пищевые ограничения
                </label>
                <select
                  value={certificateCategory}
                  onChange={(e) =>
                    setCertificateCategory(
                      e.target.value as 'family' | 'senior' | 'gluten-free' | 'sugar-free'
                    )
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="family">👨👩👧👦 Семья с детьми</option>
                  <option value="senior">👴 Пенсионер</option>
                  <option value="gluten-free">🌾 Без глютена</option>
                  <option value="sugar-free">🍬 Без сахара</option>
                </select>
              </div>

              {/* Plan button */}
              <button
                onClick={handlePlanCertificate}
                className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
              >
                Подобрать оптимальную корзину
              </button>
            </div>
          </div>

          {/* Cart preview */}
          {certificateCart && (
            <div className="bg-gradient-to-br from-green-50 to-orange-50 rounded-lg border-2 border-green-300 p-6">
              <h3 className="font-bold text-gray-900 mb-4">Рекомендуемая корзина</h3>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700">Номинал сертификата:</span>
                  <span className="font-semibold">₽{certificateCart.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700">Стоимость корзины:</span>
                  <span className="font-semibold">₽{certificateCart.totalCost}</span>
                </div>
                <div className="flex justify-between text-sm border-t border-green-300 pt-2">
                  <span className="text-gray-700">Скидка «Выручаем»:</span>
                  <span className="font-semibold text-green-700">-₽{certificateCart.discount}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t border-green-300 pt-2">
                  <span>Остаток:</span>
                  <span className="text-green-700">₽{certificateCart.remaining}</span>
                </div>
              </div>

              <div className="mb-4 p-3 bg-white rounded-lg">
                <div className="text-sm font-semibold text-gray-700 mb-2">Выбранные наборы:</div>
                <div className="text-sm text-gray-600">
                  {certificateCart.selectedBundles.map((item, idx) => {
                    const bundle = bundles.find((b) => b.id === item.bundleId);
                    return <div key={idx}>• {bundle?.name} ×{item.quantity}</div>;
                  })}
                </div>
              </div>

              <button className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors">
                Оформить по сертификату
              </button>
            </div>
          )}
        </div>
      )}

      {/* Recipes Tab */}
      {activeTab === 'recipes' && (
        <div className="space-y-6">
          {recipes.length > 0 ? (
            recipes.map((recipe, idx) => (
              <div key={idx} className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{recipe.name}</h3>
                    <p className="text-sm text-gray-600">На {recipe.servings} порции(й)</p>
                  </div>
                  <ChefHat className="text-orange-600" size={28} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {/* Ingredients */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Ингредиенты:</h4>
                    <ul className="space-y-2">
                      {recipe.ingredients.map((ing, iidx) => (
                        <li key={iidx} className="text-sm text-gray-700 flex items-start">
                          <span className="mr-2">•</span>
                          <span>
                            <strong>{ing.name}</strong> — {ing.quantity}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Steps */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Способ приготовления:</h4>
                    <ol className="space-y-2">
                      {recipe.steps.map((step, sidx) => (
                        <li key={sidx} className="text-sm text-gray-700">
                          <strong>{sidx + 1}.</strong> {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                <button className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded-lg font-medium transition-colors">
                  <Download size={16} />
                  Сохранить рецепт
                </button>
              </div>
            ))
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
              <ChefHat className="mx-auto mb-3 text-gray-400" size={40} />
              <p className="text-gray-600">
                Выберите набор в разделе «Выберите магазин» и нажмите кнопку «Просмотреть рецепты»
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
