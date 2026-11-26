import { Header } from './components/Header';
import { MetricsPanel } from './components/MetricsPanel';
import { BottomTabBar } from './components/BottomTabBar';
import { AuthScreen } from './components/AuthScreen';
import { StoreDirectorView } from './components/StoreDirectorView';
import { DisplayView } from './components/DisplayView';
import { BeneficiaryView } from './components/BeneficiaryView';
import { useAppContext } from './context/AppContext';

function App() {
  const { state } = useAppContext();

  if (!state.currentUser) {
    return <AuthScreen />;
  }

  // Role-based access control
  const isDirector = state.currentUser.portal === 'director';

  // Directors can only see: store-director, display
  // Beneficiaries can only see: display, beneficiary
  const isAccessAllowed = isDirector
    ? state.currentRole === 'store-director' || state.currentRole === 'display'
    : state.currentRole === 'display' || state.currentRole === 'beneficiary';

  if (!isAccessAllowed) {
    return (
      <div className="min-h-screen bg-[#F5F6F8]">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
            <p className="text-red-700 font-medium">Доступ запрещён для вашей роли</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F6F8]">
      <Header />
      <MetricsPanel />

      <main className="pb-24 md:pb-0">
        {state.currentRole === 'store-director' && <StoreDirectorView />}
        {state.currentRole === 'display' && <DisplayView />}
        {state.currentRole === 'beneficiary' && <BeneficiaryView />}
      </main>

      <BottomTabBar />
    </div>
  );
}

export default App;
