import React from 'react';
import { Store, Zap, User, RotateCcw } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { UserRole } from '../types';

export const BottomTabBar: React.FC = () => {
  const { state, setRole, resetDemo, logout } = useAppContext();

  if (!state.currentUser) {
    return null;
  }

  const isDirector = state.currentUser.portal === 'director';

  const tabs: Array<{ id: UserRole; icon: React.ReactNode; label: string }> = isDirector
    ? [
        { id: 'store-director', icon: <Store size={24} />, label: 'Кабинет' },
        { id: 'display', icon: <Zap size={24} />, label: 'Аналитика' },
      ]
    : [
        { id: 'display', icon: <Zap size={24} />, label: 'Витрина' },
        { id: 'beneficiary', icon: <User size={24} />, label: 'Мой кабинет' },
      ];

  return (
    <>
      {/* Bottom Tab Bar - only visible on mobile */}
      <nav className="fixed bottom-0 left-0 right-0 md:hidden bg-white border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.04)]">
        <div className="grid grid-cols-4 gap-1 px-2 py-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setRole(tab.id)}
              className={`flex flex-col items-center gap-1 py-2 px-1 rounded-2xl transition-all ${
                state.currentRole === tab.id
                  ? 'bg-yellow-400 text-gray-900'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.icon}
              <span className="text-xs font-semibold">{tab.label}</span>
            </button>
          ))}

          <button
            onClick={logout}
            className="flex flex-col items-center gap-1 py-2 px-1 rounded-2xl text-gray-600 hover:bg-gray-100 transition-all"
            title="Выход"
          >
            <User size={24} />
            <span className="text-xs font-semibold">Выход</span>
          </button>
        </div>
      </nav>

      {/* Safe area for content on mobile */}
      <div className="md:hidden h-20" />
    </>
  );
};
