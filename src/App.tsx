import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CarbonProvider } from './contexts/CarbonContext';
import { AuthForm } from './components/Auth';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ActivityTracker } from './components/ActivityTracker';
import { Insights } from './components/Insights';
import { Achievements } from './components/Achievements';
import { Settings } from './components/Settings';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/80">Loading CarbonTrack...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm />;
  }

  return (
    <CarbonProvider>
      <CarbonApp currentView={currentView} setCurrentView={setCurrentView} />
    </CarbonProvider>
  );
}

function CarbonApp({
  currentView,
  setCurrentView,
}: {
  currentView: string;
  setCurrentView: (view: string) => void;
}) {
  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentView} />;
      case 'track':
        return <ActivityTracker onNavigate={setCurrentView} />;
      case 'insights':
        return <Insights />;
      case 'achievements':
        return <Achievements onNavigate={setCurrentView} />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard onNavigate={setCurrentView} />;
    }
  };

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView}>
      {renderView()}
    </Layout>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
