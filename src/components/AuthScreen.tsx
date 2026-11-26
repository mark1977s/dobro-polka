import React, { useState } from 'react';
import { Mail, Lock, User } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export const AuthScreen: React.FC = () => {
  const { quickLoginDirector, quickLoginBeneficiary } = useAppContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-2">Добрая полка</h1>
          <p className="text-gray-600 font-medium">Сеть спасения продуктов</p>
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-8 mb-6">
          <h2 className="text-2xl font-extrabold text-gray-900 mb-6">Вход в демо</h2>

          <div className="space-y-4 mb-6">
            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Пароль</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition-all"
                />
              </div>
            </div>
          </div>

          <button
            onClick={quickLoginBeneficiary}
            className="w-full px-6 py-3 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-extrabold rounded-2xl transition-all shadow-[0_2px_8px_rgba(255,221,45,0.3)] hover:shadow-[0_4px_16px_rgba(255,221,45,0.4)]"
          >
            Войти в демо
          </button>
        </div>

        {/* Quick login options */}
        <div className="space-y-3">
          <p className="text-center text-sm text-gray-600 font-medium">или выберите роль:</p>

          <button
            onClick={quickLoginDirector}
            className="w-full px-6 py-4 bg-white rounded-3xl border-2 border-gray-900 text-gray-900 font-extrabold flex items-center justify-center gap-3 hover:bg-gray-900 hover:text-white transition-all shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)]"
          >
            <User size={20} />
            Директор магазина
          </button>

          <button
            onClick={quickLoginBeneficiary}
            className="w-full px-6 py-4 bg-white rounded-3xl border-2 border-gray-900 text-gray-900 font-extrabold flex items-center justify-center gap-3 hover:bg-gray-900 hover:text-white transition-all shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)]"
          >
            <User size={20} />
            Благополучатель
          </button>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-500 mt-8">
          Это демоверсия. Данные сбрасываются при перезагрузке.
        </p>
      </div>
    </div>
  );
};
