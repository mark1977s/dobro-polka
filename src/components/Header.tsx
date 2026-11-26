import React from 'react';
import { RotateCcw, LogOut, User } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { UserRole } from '../types';

export const Header: React.FC = () => {
  const { state, setRole, resetDemo, logout } = useAppContext();

  if (!state.currentUser) {
    return null;
  }

  const isDirector = state.currentUser.portal === 'director';

  const roles: Array<{ id: UserRole; label: string }> = isDirector
    ? [
        { id: 'store-director', label: '1. Кабинет директора' },
        { id: 'display', label: '2. Аналитика: Добрая полка' },
      ]
    : [
        { id: 'display', label: '1. Витрина: Добрая полка' },
        { id: 'beneficiary', label: '2. Кабинет благополучателя' },
      ];

  return (
    <header className="bg-white border-b border-gray-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Добрая полка</h1>
            <p className="text-sm text-gray-600">Сеть спасения продуктов</p>
          </div>

          <div className="flex items-center gap-3">
            {state.currentUser && (
              <div className="hidden sm:flex items-center gap-3 px-4 py-2 rounded-2xl bg-gray-50 border border-gray-200">
                <User size={18} className="text-gray-700" />
                <div className="text-sm">
                  <div className="font-semibold text-gray-900">{state.currentUser.name}</div>
                  <div className="text-xs text-gray-600">
                    {state.currentUser.portal === 'director' ? 'Директор магазина' : 'Благополучатель'}
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="ml-2 p-1 text-gray-600 hover:text-gray-900 transition-colors"
                  title="Выход"
                >
                  <LogOut size={16} />
                </button>
              </div>
            )}

            <button
              onClick={resetDemo}
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold rounded-2xl transition-colors shadow-[0_2px_8px_rgba(255,221,45,0.3)]"
            >
              <RotateCcw size={18} />
              Сбросить
            </button>
          </div>
        </div>

        {state.currentUser && (
          <div className="hidden sm:flex gap-2 flex-wrap">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => setRole(role.id)}
                className={`px-4 py-2 rounded-2xl font-semibold transition-all ${
                  state.currentRole === role.id
                    ? 'bg-gray-900 text-white shadow-[0_4px_12px_rgba(0,0,0,0.15)]'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {role.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
};
