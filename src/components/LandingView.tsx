import React from 'react';
import {
  ShieldCheck,
  Lock,
  Sparkles,
  Key,
  Database,
  ArrowRight,
  Brain,
  Feather,
  CheckCircle2,
  Server,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LandingViewProps {
  onOpenSecurity: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onOpenSecurity }) => {
  const { signInWithGoogle, error, clearError } = useAuth();

  return (
    <div id="landing-page" className="min-h-screen bg-[#FAF9F6] text-slate-900 flex flex-col justify-between selection:bg-amber-100">
      {/* Top Navigation */}
      <header className="max-w-6xl w-full mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-amber-300 flex items-center justify-center font-serif-journal font-bold text-lg shadow-sm">
            R
          </div>
          <div>
            <span className="font-bold text-base tracking-tight text-slate-900">ReflectAI</span>
            <span className="block text-[10px] text-slate-500 font-medium">Personal Gemini Journal</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="landing-security-spec-btn"
            onClick={onOpenSecurity}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-2 rounded-lg hover:bg-slate-200/50 transition-colors"
          >
            Security Architecture
          </button>
          <button
            id="landing-signin-nav-btn"
            onClick={signInWithGoogle}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-all hover:shadow-md"
          >
            <span>Sign In with Google</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-4xl mx-auto px-6 py-12 text-center space-y-8 my-auto">
        {/* Challenge & Security Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-semibold shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>Cloud Run AI Challenge • Gemini 2.5 Flash Production Starter</span>
        </div>

        {/* Main Headline */}
        <div className="space-y-4">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-slate-950 font-serif-journal leading-[1.15]">
            A private sanctuary for honest thought and AI-guided self-discovery.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
            Engage in multi-turn reflections with Gemini, synthesize complex emotional threads into key insights, and maintain privacy with hardened, owner-bound data isolation.
          </p>
        </div>

        {/* Auth Action Area */}
        <div className="pt-4 flex flex-col items-center gap-3 max-w-md mx-auto">
          {error && (
            <div
              id="landing-auth-error"
              className="w-full p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl text-left flex items-start justify-between gap-2"
            >
              <span>{error}</span>
              <button onClick={clearError} className="font-bold text-rose-900">×</button>
            </div>
          )}

          <button
            id="google-signin-hero-btn"
            onClick={signInWithGoogle}
            className="w-full flex items-center justify-center gap-3 px-6 py-3.5 bg-slate-950 hover:bg-slate-800 text-white rounded-2xl font-semibold text-sm shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google Sign-In</span>
          </button>

          <span className="text-xs text-slate-500 flex items-center gap-1.5">
            <Lock className="w-3 h-3 text-emerald-600" />
            <span>Owner-bound UID partitioning • No passwords stored</span>
          </span>
        </div>

        {/* Feature & Security Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-8 text-left">
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-800">
              <Brain className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 font-serif-journal">Empathetic Multi-Turn Gemini</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Maintains contextual dialogue history to gently challenge blind spots, reflect emotional nuance, and pose targeted questions.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-800">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 font-serif-journal">Owner-Bound Authorization</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Firestore security rules strictly bind all records to <code className="text-[11px] bg-slate-100 px-1 py-0.5 rounded">request.auth.uid == userId</code>.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200/80 flex items-center justify-center text-indigo-800">
              <Key className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 font-serif-journal">Server-Side Gemini Credentials</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              All Gemini operations execute through Google Cloud Secret Manager-backed server APIs. No API keys exist in client code.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/70 py-6 px-6 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>ReflectAI • Built for the Cloud Run AI Challenge</span>
          <div className="flex items-center gap-4 text-slate-600 font-medium">
            <button onClick={onOpenSecurity} className="hover:text-slate-900">
              Threat Model & Specs
            </button>
            <span>•</span>
            <span>dev-tutorial=cloud-run-ai-challenge</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
