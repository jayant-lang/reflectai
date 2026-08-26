import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LandingView } from './components/LandingView';
import { Dashboard } from './components/Dashboard';
import { SecurityDrawer } from './components/SecurityDrawer';
import { Sparkles, RefreshCw } from 'lucide-react';

function AppContent() {
  const { user, loading } = useAuth();
  const [isLandingSecurityOpen, setIsLandingSecurityOpen] = useState(false);

  if (loading) {
    return (
      <div
        id="app-auth-loading"
        className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center gap-4 text-slate-700"
      >
        <div className="w-12 h-12 rounded-2xl bg-slate-900 text-amber-300 flex items-center justify-center font-serif-journal font-bold text-xl shadow-md animate-pulse">
          R
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          <span>Verifying secure session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <LandingView onOpenSecurity={() => setIsLandingSecurityOpen(true)} />
        <SecurityDrawer
          isOpen={isLandingSecurityOpen}
          onClose={() => setIsLandingSecurityOpen(false)}
        />
      </>
    );
  }

  return <Dashboard />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
