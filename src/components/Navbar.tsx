import React, { useState } from 'react';
import {
  Menu,
  ShieldCheck,
  LogOut,
  User,
  Sparkles,
  ExternalLink,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  onToggleSidebarMobile: () => void;
  onOpenSecurity: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleSidebarMobile,
  onOpenSecurity,
}) => {
  const { user, signOut } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);

  return (
    <header
      id="app-navbar"
      className="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between z-30 shrink-0 shadow-2xs"
    >
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          id="mobile-sidebar-toggle"
          onClick={onToggleSidebarMobile}
          className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-slate-900 text-amber-300 flex items-center justify-center font-serif-journal font-bold text-sm shadow-xs">
            R
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <span className="font-bold text-sm text-slate-900 tracking-tight">ReflectAI</span>
            <span className="text-[10px] uppercase font-bold text-amber-900 bg-amber-100/80 px-2 py-0.5 rounded-full border border-amber-200">
              Gemini 2.5 Flash
            </span>
          </div>
        </div>
      </div>

      {/* Center / Privacy status indicator */}
      <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
        <span>Owner-Bound UID Isolation Active</span>
      </div>

      {/* Right: User Profile & Security Inspector */}
      <div className="flex items-center gap-2.5">
        <button
          id="nav-security-inspector-btn"
          onClick={onOpenSecurity}
          className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 flex items-center gap-1 text-xs font-medium transition-colors"
          title="Security Architecture & Threat Model"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span className="hidden sm:inline">Security Specs</span>
        </button>

        {/* User Dropdown */}
        <div className="relative">
          <button
            id="user-profile-menu-trigger"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'User'}
                className="w-7 h-7 rounded-full border border-slate-300 object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-semibold">
                {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
              </div>
            )}
            <span className="text-xs font-medium text-slate-800 hidden lg:inline max-w-[120px] truncate">
              {user?.displayName || user?.email || 'User'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {dropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setDropdownOpen(false)}
              />
              <div
                id="user-dropdown-menu"
                className="absolute right-0 mt-1 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs text-slate-700"
              >
                <div className="px-3.5 py-2 border-b border-slate-100">
                  <div className="font-semibold text-slate-900 truncate">{user?.displayName || 'Authenticated User'}</div>
                  <div className="text-[11px] text-slate-400 font-mono truncate">{user?.email}</div>
                  <div className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded mt-1 inline-block border border-emerald-100">
                    Session: Authenticated
                  </div>
                </div>

                <button
                  id="dropdown-security-btn"
                  onClick={() => {
                    setDropdownOpen(false);
                    onOpenSecurity();
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Security & Isolation Rules</span>
                </button>

                <div className="border-t border-slate-100 my-1" />

                <button
                  id="signout-button"
                  onClick={() => {
                    setDropdownOpen(false);
                    signOut();
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-rose-50 text-rose-600 flex items-center gap-2 font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
