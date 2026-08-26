import React from 'react';
import {
  ShieldCheck,
  Lock,
  Server,
  Key,
  UserCheck,
  X,
  Check,
  FileCode2,
  Sliders,
  AlertOctagon,
} from 'lucide-react';

interface SecurityDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SecurityDrawer: React.FC<SecurityDrawerProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const securityPillars = [
    {
      title: 'Firebase Authentication',
      icon: UserCheck,
      status: 'Verified',
      description:
        'User identities are established using Google Sign-In via Firebase Auth. No custom passwords are stored or handled.',
      badge: 'Identity Provider',
    },
    {
      title: 'Server-Side Token Verification',
      icon: Lock,
      status: 'Enforced',
      description:
        'Every API request cryptographically verifies the Firebase ID token. Authenticated UID is derived server-side without trusting client headers.',
      badge: 'Fail-Closed Auth',
    },
    {
      title: 'Owner-Bound Firestore Authorization',
      icon: ShieldCheck,
      status: 'Enforced by Rules',
      description:
        'Firestore security rules enforce request.auth.uid == userId for all reads and writes in /users/{userId}/... paths.',
      badge: 'Owner-Bound Authorization',
    },
    {
      title: 'Server-Side Gemini Credentials',
      icon: Key,
      status: 'Server-Isolated',
      description:
        'Gemini API credentials reside exclusively on the server and are injected via Google Cloud Secret Manager. No API keys exist in client code.',
      badge: 'Secret Manager Isolation',
    },
    {
      title: 'Payload Validation & Size Limits',
      icon: Sliders,
      status: 'Enforced',
      description:
        'Server-side schema validation enforces strict type checking, message length bounds (6,000 chars), and request body limits (2MB).',
      badge: 'Input Sanitation',
    },
    {
      title: 'Rate Limiting & Abuse Prevention',
      icon: Server,
      status: 'Sliding Window',
      description:
        'In-memory sliding window rate-limiting restricts excessive request volume per authenticated user.',
      badge: 'Abuse Mitigation',
    },
    {
      title: 'Sanitized Error Handling',
      icon: AlertOctagon,
      status: 'Active',
      description:
        'Internal system details, stack traces, API keys, and sensitive user data are withheld from client-facing responses and client logs.',
      badge: 'Safe Diagnostics',
    },
  ];

  return (
    <div
      id="security-drawer-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex justify-end"
      onClick={onClose}
    >
      <div
        id="security-drawer-panel"
        className="w-full max-w-xl bg-white h-full shadow-2xl overflow-y-auto flex flex-col p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Security Architecture & Privacy</h2>
              <p className="text-xs text-slate-500">Security controls & defense-in-depth specifications</p>
            </div>
          </div>
          <button
            id="close-security-drawer"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Close security inspector"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Privacy-Safe Session Status (Zero PII or UID Exposure) */}
        <div className="my-5 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Session Security State</span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              <Check className="w-3 h-3" /> Controls Active
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
            <div className="p-2.5 bg-white rounded-lg border border-slate-200">
              <span className="text-[11px] text-slate-400 block">Authentication Status</span>
              <span className="font-semibold text-slate-900">Verified</span>
            </div>
            <div className="p-2.5 bg-white rounded-lg border border-slate-200">
              <span className="text-[11px] text-slate-400 block">Authorization</span>
              <span className="font-semibold text-slate-900">Owner-Bound</span>
            </div>
            <div className="p-2.5 bg-white rounded-lg border border-slate-200">
              <span className="text-[11px] text-slate-400 block">Data Scope</span>
              <span className="font-semibold text-slate-900">Private User Namespace</span>
            </div>
            <div className="p-2.5 bg-white rounded-lg border border-slate-200">
              <span className="text-[11px] text-slate-400 block">Credential Exposure</span>
              <span className="font-semibold text-slate-900">None Client-Side</span>
            </div>
          </div>
        </div>

        {/* Pillars */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Implemented Security Controls</h3>
          {securityPillars.map((p, i) => {
            const Icon = p.icon;
            return (
              <div
                key={i}
                id={`security-pillar-${i}`}
                className="p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors bg-white"
              >
                <div className="flex items-start justify-between gap-3 mb-1">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-emerald-600 shrink-0" />
                    <h4 className="text-xs font-bold text-slate-900">{p.title}</h4>
                  </div>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    {p.badge}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed pl-6">{p.description}</p>
              </div>
            );
          })}
        </div>

        {/* Security Rules Snippet */}
        <div className="mt-5">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            <FileCode2 className="w-4 h-4 text-slate-600" />
            <span>Deployed Firestore Authorization Rule</span>
          </div>
          <pre className="p-3 bg-slate-900 text-slate-200 text-xs rounded-xl overflow-x-auto font-mono leading-relaxed">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null 
        && request.auth.uid == userId;

      match /{allSubcollections=**} {
        allow read, write: if request.auth != null 
          && request.auth.uid == userId;
      }
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}`}
          </pre>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200 flex justify-end">
          <button
            id="dismiss-security-drawer-btn"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
