import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { ApplicationState, UserRole, User, ActivityLog } from '../types';
import { getInitialState, createDemoDirector, createDemoBeneficiary } from '../data/mockData';

interface AppContextType {
  state: ApplicationState;
  setRole: (role: UserRole) => void;
  resetDemo: () => void;
  login: (user: User) => void;
  logout: () => void;
  quickLoginDirector: () => void;
  quickLoginBeneficiary: () => void;
  transferProductToShelf: (productId: string, quantity: number) => void;
  updateDirectorMetrics: (savedKg: number, disposalSavings: number) => void;
  addDonation: (shortageId: string, quantity: number, buyerName: string) => void;
  addActivityLog: (log: Omit<ActivityLog, 'id' | 'timestamp'>) => void;
  acceptEveningPickup: (partnerId: string, aggregatorStoreId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'dobro_polka_state';
const USER_STORAGE_KEY = 'dobro_polka_user';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ApplicationState>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const userStored = localStorage.getItem(USER_STORAGE_KEY);
      const initialState = stored ? JSON.parse(stored) : getInitialState();
      if (userStored) {
        initialState.currentUser = JSON.parse(userStored);
      }
      return initialState;
    } catch {
      return getInitialState();
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (state.currentUser) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(state.currentUser));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, [state.currentUser]);

  const setRole = (role: UserRole) => {
    setState((prev) => ({ ...prev, currentRole: role }));
  };

  const login = (user: User) => {
    const initialRole = user.portal === 'director' ? 'store-director' : 'display';
    setState((prev) => ({
      ...prev,
      currentUser: user,
      currentRole: initialRole,
    }));
  };

  const logout = () => {
    setState((prev) => ({
      ...prev,
      currentUser: null,
      currentRole: 'display',
    }));
    localStorage.removeItem(USER_STORAGE_KEY);
  };

  const quickLoginDirector = () => {
    const demoUser = createDemoDirector();
    login(demoUser);
  };

  const quickLoginBeneficiary = () => {
    const demoUser = createDemoBeneficiary();
    login(demoUser);
  };

  const resetDemo = () => {
    const freshState = getInitialState();
    setState(freshState);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(freshState));
    localStorage.removeItem(USER_STORAGE_KEY);
  };

  const transferProductToShelf = (productId: string, quantity: number) => {
    setState((prev) => {
      const newState = { ...prev, products: [...prev.products], shortages: [...prev.shortages], activityLog: [...prev.activityLog], eveningPickups: [...prev.eveningPickups], stats: { ...prev.stats } };
      const productIndex = newState.products.findIndex((p) => p.id === productId);

      if (productIndex !== -1) {
        const product = newState.products[productIndex];
        const storeName = newState.stores.find((s) => s.id === product.storeId)?.name || 'Unknown Store';
        const newQuantity = product.quantity - quantity;

        if (newQuantity > 0) {
          newState.products[productIndex] = {
            ...product,
            quantity: newQuantity,
          };
        } else {
          newState.products.splice(productIndex, 1);
        }

        const weightEstimate = quantity * 0.5;
        newState.stats.savedKg += weightEstimate;
        newState.stats.disposalSavings += weightEstimate * 50;

        // Add activity log
        newState.activityLog.unshift({
          id: `log-${Date.now()}`,
          type: 'transfer',
          storeName,
          itemName: product.name,
          quantity,
          timestamp: new Date().toISOString(),
        });
      }

      return newState;
    });
  };

  const addDonation = (shortageId: string, quantity: number, buyerName: string) => {
    // Generate unique ID BEFORE setState to prevent duplicates from React StrictMode
    const uniqueId = crypto.randomUUID();

    const donationLogEntry = {
      id: uniqueId,
      type: 'donation' as const,
      buyerName,
      itemName: '',
      quantity,
      timestamp: new Date().toISOString(),
    };

    setState((prev) => {
      const newState = { ...prev, products: [...prev.products], shortages: [...prev.shortages], activityLog: [...prev.activityLog], eveningPickups: [...prev.eveningPickups], stats: { ...prev.stats } };
      const shortageIndex = newState.shortages.findIndex((s) => s.id === shortageId);

      if (shortageIndex !== -1) {
        const shortage = newState.shortages[shortageIndex];
        const shortageName = shortage.name;

        // Update log entry with item name
        donationLogEntry.itemName = shortageName;

        newState.shortages[shortageIndex] = {
          ...shortage,
          collectedQuantity: Math.min(shortage.collectedQuantity + quantity, shortage.neededQuantity),
        };

        // Add activity log only if not already present
        if (!newState.activityLog.some((e) => e.id === uniqueId)) {
          newState.activityLog = [donationLogEntry, ...newState.activityLog];
        }

        // Check if bundle is complete
        if (
          newState.shortages.every((s) => s.collectedQuantity >= s.neededQuantity)
        ) {
          newState.stats.bundlesDistributed += 1;
          // Reset shortages for next bundle
          newState.shortages = newState.shortages.map((s) => ({
            ...s,
            collectedQuantity: 0,
          }));

          const bundleId = crypto.randomUUID();
          if (!prev.activityLog.some((e) => e.id === bundleId)) {
            newState.activityLog.unshift({
              id: bundleId,
              type: 'bundle_created',
              itemName: 'Новый продуктовый набор собран',
              quantity: 1,
              timestamp: new Date().toISOString(),
            });
          }
        }
      }

      return newState;
    });
  };

  const updateDirectorMetrics = (savedKg: number, disposalSavings: number) => {
    setState((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        savedKg,
        disposalSavings,
      },
    }));
  };

  const addActivityLog = (log: Omit<ActivityLog, 'id' | 'timestamp'>) => {
    setState((prev) => ({
      ...prev,
      activityLog: [
        {
          ...log,
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
        },
        ...prev.activityLog,
      ],
    }));
  };

  const acceptEveningPickup = (partnerId: string, aggregatorStoreId: string) => {
    const pickupId = crypto.randomUUID();

    setState((prev) => {
      const newState = { ...prev, products: [...prev.products], shortages: [...prev.shortages], activityLog: [...prev.activityLog], eveningPickups: [...prev.eveningPickups], stats: { ...prev.stats } };
      const partner = newState.localPartners.find((p) => p.id === partnerId);

      if (partner) {
        // Create evening pickup record
        const eveningPickup = {
          id: pickupId,
          partnerId,
          aggregatorStoreId,
          items: [],
          status: 'accepted' as const,
          taxBonus: 500, // Simulated tax benefit
          reputationBonus: 10,
          createdAt: new Date().toISOString(),
          completedAt: new Date().toISOString(),
        };

        newState.eveningPickups.push(eveningPickup);

        // Add to activity log with deduplication
        const eventId = crypto.randomUUID();
        if (!newState.activityLog.some((e) => e.id === eventId)) {
          newState.activityLog = [{
            id: eventId,
            type: 'evening_pickup',
            partnerName: partner.name,
            storeName: newState.stores.find((s) => s.id === aggregatorStoreId)?.name,
            itemName: `Вечерняя партия от ${partner.name}`,
            quantity: 1,
            timestamp: new Date().toISOString(),
          }, ...newState.activityLog];
        }

        newState.stats.savedKg += 5; // Simulated weight
        newState.stats.disposalSavings += 1500; // Simulated savings
      }

      return newState;
    });
  };

  return (
    <AppContext.Provider
      value={{
        state,
        setRole,
        resetDemo,
        login,
        logout,
        quickLoginDirector,
        quickLoginBeneficiary,
        transferProductToShelf,
        updateDirectorMetrics,
        addDonation,
        addActivityLog,
        acceptEveningPickup,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};
