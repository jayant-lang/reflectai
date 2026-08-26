import React, { useState } from 'react';
import {
  Plus,
  MessageSquare,
  Sparkles,
  Search,
  Trash2,
  Lock,
  ChevronRight,
  Filter,
  Calendar,
  X,
  Compass,
} from 'lucide-react';
import { Conversation } from '../types';

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  activeTab: 'journal' | 'summaries' | 'insights';
  onSelectConversation: (id: string) => void;
  onNewConversation: (reflectionFocus?: string) => void;
  onDeleteConversation: (id: string) => void;
  onSelectTab: (tab: 'journal' | 'summaries' | 'insights') => void;
  onOpenSecurity: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

const MOOD_FILTERS = ['All', 'Thoughtful', 'Anxious', 'Grateful', 'Seeking Clarity', 'Peaceful'];

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  activeConversationId,
  activeTab,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  onSelectTab,
  onOpenSecurity,
  isOpenMobile,
  onCloseMobile,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedMood, setSelectedMood] = useState<string>('All');

  const filteredConversations = conversations.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.lastMessageSnippet && c.lastMessageSnippet.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (c.reflectionFocus && c.reflectionFocus.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesMood = selectedMood === 'All' || c.mood === selectedMood;

    return matchesSearch && matchesMood;
  });

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        id="app-sidebar"
        className={`fixed md:static inset-y-0 left-0 z-40 w-80 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 ease-in-out ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Top Header / App Brand */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-amber-300 flex items-center justify-center font-serif-journal font-bold text-base shadow-sm">
              R
            </div>
            <div>
              <span className="font-bold text-sm text-slate-900 tracking-tight">ReflectAI</span>
              <span className="block text-[10px] text-slate-400 font-medium">Personal Gemini Sanctuary</span>
            </div>
          </div>
          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Primary Action Button */}
        <div className="p-3">
          <button
            id="new-reflection-btn"
            onClick={() => {
              onNewConversation();
              if (isOpenMobile) onCloseMobile();
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-all hover:shadow"
          >
            <Plus className="w-4 h-4" />
            <span>New Reflection Session</span>
          </button>
        </div>

        {/* Navigation Tabs (Sessions vs Syntheses vs Insight Map) */}
        <div className="px-3 pb-2 flex gap-1">
          <button
            id="tab-journal-btn"
            onClick={() => onSelectTab('journal')}
            className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium transition-all ${
              activeTab === 'journal'
                ? 'bg-slate-100 text-slate-900 font-semibold shadow-2xs'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
            title="Reflection Sessions"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Sessions</span>
          </button>

          <button
            id="tab-summaries-btn"
            onClick={() => onSelectTab('summaries')}
            className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium transition-all ${
              activeTab === 'summaries'
                ? 'bg-amber-100/80 text-amber-900 font-semibold shadow-2xs'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
            title="Syntheses & Key Insights"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Vault</span>
          </button>

          <button
            id="tab-insights-btn"
            onClick={() => onSelectTab('insights')}
            className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium transition-all ${
              activeTab === 'insights'
                ? 'bg-slate-900 text-amber-300 font-semibold shadow-2xs'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
            title="Insight Map — Personal Pattern Discovery"
          >
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <span>Map</span>
          </button>
        </div>

        {/* Search & Mood Filter */}
        {activeTab === 'journal' && (
          <div className="px-3 py-2 space-y-2 border-y border-slate-100 bg-slate-50/50">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                id="search-conversations-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search reflections..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400 text-slate-800"
              />
            </div>

            {/* Quick mood filters */}
            <div className="flex gap-1 overflow-x-auto no-scrollbar py-0.5">
              {MOOD_FILTERS.map((mood) => (
                <button
                  key={mood}
                  onClick={() => setSelectedMood(mood)}
                  className={`text-[10px] px-2 py-0.5 rounded-md whitespace-nowrap transition-colors ${
                    selectedMood === mood
                      ? 'bg-slate-800 text-white font-medium'
                      : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {mood}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {activeTab === 'journal' ? (
            filteredConversations.length === 0 ? (
              <div className="p-6 text-center text-slate-400">
                <Compass className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-xs font-medium">No reflections found</p>
                <p className="text-[11px] mt-1 text-slate-400">Start a new session to begin writing.</p>
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const isActive = conv.id === activeConversationId;
                return (
                  <div
                    key={conv.id}
                    id={`conv-item-${conv.id}`}
                    onClick={() => {
                      onSelectConversation(conv.id);
                      if (isOpenMobile) onCloseMobile();
                    }}
                    className={`group relative p-3 rounded-xl cursor-pointer transition-all border ${
                      isActive
                        ? 'bg-[#FAF9F6] border-slate-300 shadow-xs'
                        : 'border-transparent hover:bg-slate-50 hover:border-slate-200/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? 'bg-amber-600' : 'bg-slate-300'
                            }`}
                          />
                          <h4
                            className={`text-xs font-semibold truncate ${
                              isActive ? 'text-slate-900' : 'text-slate-700'
                            }`}
                          >
                            {conv.title || 'Reflection Session'}
                          </h4>
                        </div>

                        {conv.lastMessageSnippet ? (
                          <p className="text-[11px] text-slate-500 line-clamp-1 leading-snug">
                            {conv.lastMessageSnippet}
                          </p>
                        ) : (
                          <p className="text-[11px] text-slate-400 italic">Fresh reflection canvas</p>
                        )}
                      </div>

                      {/* Delete on hover */}
                      <button
                        id={`delete-conv-${conv.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm('Delete this reflection session and its messages?')) {
                            onDeleteConversation(conv.id);
                          }
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-opacity"
                        title="Delete conversation"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-2.5 h-2.5" />
                        {new Date(conv.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                      {conv.mood && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                          {conv.mood}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )
          ) : activeTab === 'summaries' ? (
            <div className="p-4 text-center">
              <Sparkles className="w-6 h-6 mx-auto mb-1 text-amber-600" />
              <p className="text-xs font-semibold text-slate-800">Syntheses Vault</p>
              <p className="text-[11px] text-slate-400 mt-1">Viewing all saved reflection syntheses</p>
            </div>
          ) : (
            <div className="p-4 text-center">
              <Compass className="w-6 h-6 mx-auto mb-1 text-amber-500" />
              <p className="text-xs font-semibold text-slate-800">Insight Map</p>
              <p className="text-[11px] text-slate-400 mt-1">Discovering recurring personal patterns</p>
            </div>
          )}
        </div>

        {/* Footer: Privacy & Security Badge */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/70">
          <button
            id="sidebar-security-badge"
            onClick={onOpenSecurity}
            className="w-full flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200/80 hover:border-slate-300 text-slate-700 text-xs transition-colors shadow-2xs"
          >
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-emerald-600" />
              <div className="text-left">
                <span className="block font-semibold text-[11px] text-slate-800">Isolated & Private</span>
                <span className="block text-[9px] text-slate-400">UID-Bound Firestore & Secret Mgr</span>
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      </aside>
    </>
  );
};
