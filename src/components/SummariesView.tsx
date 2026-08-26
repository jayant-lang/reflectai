import React, { useState } from 'react';
import { Sparkles, Calendar, Heart, ArrowRight, Search, Trash2, BookOpen } from 'lucide-react';
import { JournalSummary } from '../types';
import { SummaryModal } from './SummaryModal';

interface SummariesViewProps {
  summaries: JournalSummary[];
  onDeleteSummary: (summaryId: string) => Promise<void>;
  onOpenConversation: (conversationId: string) => void;
  onToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

export const SummariesView: React.FC<SummariesViewProps> = ({
  summaries,
  onDeleteSummary,
  onOpenConversation,
  onToast,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSummary, setSelectedSummary] = useState<JournalSummary | null>(null);

  const filteredSummaries = summaries.filter((s) => {
    const q = searchQuery.toLowerCase();
    return (
      s.title.toLowerCase().includes(q) ||
      s.summary.toLowerCase().includes(q) ||
      (s.importantTopics && s.importantTopics.some((t) => t.toLowerCase().includes(q))) ||
      (s.moodAnalysis && s.moodAnalysis.toLowerCase().includes(q))
    );
  });

  return (
    <div id="summaries-view" className="flex-1 h-full overflow-y-auto bg-[#FAF9F6] p-6 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Reflective Vault</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 font-serif-journal">Syntheses & Key Insights</h1>
            <p className="text-sm text-slate-600">Structured takeaways and breakthroughs across your journal reflections</p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="summaries-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search insights & topics..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-400 text-slate-800"
            />
          </div>
        </div>

        {/* Empty state */}
        {summaries.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 shadow-sm max-w-lg mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 mx-auto mb-4">
              <Sparkles className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1 font-serif-journal">No Journal Syntheses Yet</h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-6">
              When you engage in a reflective conversation, click <strong>"Synthesize Session"</strong> in the top bar to generate structured takeaways, insights, and actionable commitments.
            </p>
          </div>
        ) : filteredSummaries.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-xl border border-slate-200">
            <p className="text-sm text-slate-500">No syntheses found matching "{searchQuery}".</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSummaries.map((s) => (
              <div
                key={s.id}
                id={`summary-card-${s.id}`}
                onClick={() => setSelectedSummary(s)}
                className="group p-5 bg-white rounded-2xl border border-slate-200/90 hover:border-slate-400/80 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(s.createdAt).toLocaleDateString()}
                    </span>
                    {s.moodAnalysis && (
                      <span className="text-[10px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200 flex items-center gap-1">
                        <Heart className="w-2.5 h-2.5 text-rose-500" />
                        {s.moodAnalysis}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 group-hover:text-slate-800 font-serif-journal mb-2 line-clamp-1">
                    {s.title}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4">
                    {s.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {s.importantTopics?.slice(0, 2).map((t, idx) => (
                      <span key={idx} className="text-[10px] px-1.5 py-0.5 bg-slate-100 rounded text-slate-600">
                        #{t}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    {s.conversationId && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenConversation(s.conversationId);
                        }}
                        className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded"
                        title="Reopen source conversation"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm('Delete this synthesis?')) {
                          onDeleteSummary(s.id);
                        }
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                      title="Delete synthesis"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-amber-700 font-medium text-[11px] group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                      Read <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <SummaryModal
        summary={selectedSummary}
        isOpen={Boolean(selectedSummary)}
        onClose={() => setSelectedSummary(null)}
        onDelete={onDeleteSummary}
        onToast={onToast}
      />
    </div>
  );
};
