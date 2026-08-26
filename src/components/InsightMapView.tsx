import React, { useState, useMemo } from 'react';
import {
  Compass,
  Sparkles,
  Calendar,
  Layers,
  Repeat,
  Heart,
  ArrowRight,
  RefreshCw,
  HelpCircle,
  TrendingUp,
  BookOpen,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { JournalSummary, GeneratedInsight } from '../types';
import { useAuth } from '../context/AuthContext';
import { generateInsightSynthesis } from '../services/apiJournal';
import {
  extractRecurringThemes,
  buildPatternTimeline,
  aggregateMoodSnapshot,
  extractRepeatedActions,
  computeLocalInsightSynthesis,
} from '../utils/insightMapEngine';

interface InsightMapViewProps {
  summaries: JournalSummary[];
  onOpenConversation: (conversationId: string) => void;
  onStartNewReflection: () => void;
  onToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

export const InsightMapView: React.FC<InsightMapViewProps> = ({
  summaries,
  onOpenConversation,
  onStartNewReflection,
  onToast,
}) => {
  const { user } = useAuth();

  const [isGeneratingInsight, setIsGeneratingInsight] = useState<boolean>(false);
  const [activeInsight, setActiveInsight] = useState<GeneratedInsight | null>(null);

  // Memoized aggregations
  const themes = useMemo(() => extractRecurringThemes(summaries), [summaries]);
  const timeline = useMemo(() => buildPatternTimeline(summaries), [summaries]);
  const moodSnapshot = useMemo(() => aggregateMoodSnapshot(summaries), [summaries]);
  const repeatedActions = useMemo(() => extractRepeatedActions(summaries), [summaries]);

  // Default insight (local fallback or generated)
  const defaultInsight = useMemo(() => {
    return computeLocalInsightSynthesis(summaries);
  }, [summaries]);

  const currentInsight = activeInsight || defaultInsight;

  const handleGenerateFreshInsight = async () => {
    if (!user) {
      onToast('Please authenticate to generate fresh insights.', 'error');
      return;
    }

    if (summaries.length === 0) {
      onToast('Complete at least one reflection session first.', 'info');
      return;
    }

    setIsGeneratingInsight(true);
    try {
      const token = await user.getIdToken();
      const result = await generateInsightSynthesis(token);
      setActiveInsight(result);
      onToast('Generated fresh pattern synthesis using your private reflections.', 'success');
    } catch (err: any) {
      console.error('Fresh insight generation error:', err?.message);
      // Fall back to local calculation
      setActiveInsight(computeLocalInsightSynthesis(summaries));
      onToast(
        err.message || 'Pattern synthesis fallback loaded from local reflection history.',
        'info'
      );
    } finally {
      setIsGeneratingInsight(false);
    }
  };

  const isZeroState = summaries.length === 0;
  const isEarlyState = summaries.length > 0 && summaries.length <= 2;

  return (
    <div id="insight-map-view" className="flex-1 h-full overflow-y-auto bg-[#FAF9F6] p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* 1. HERO SECTION */}
        <header className="pb-6 border-b border-slate-200/80">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900 bg-amber-100/80 px-2 py-0.5 rounded-full border border-amber-200">
                  Original Ideathon Feature
                </span>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Personal Pattern Discovery
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-serif-journal tracking-tight">
                Your Insight Map
              </h1>
              <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                See the themes, ideas, and intentions that keep returning across your reflections.
              </p>
              <p className="text-xs text-slate-400 italic mt-1">
                "Your journal doesn't just store memories — it helps you notice the patterns connecting them."
              </p>
            </div>

            {/* Privacy Badge */}
            <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-xl border border-slate-200/80 shadow-2xs self-start md:self-auto text-xs text-slate-600">
              <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Isolated to your authenticated UID</span>
            </div>
          </div>

          {/* Early Pattern Notice if 1-2 summaries */}
          {isEarlyState && (
            <div
              id="early-pattern-banner"
              className="mt-4 p-3.5 bg-amber-50/80 border border-amber-200/80 rounded-xl flex items-start gap-3 text-xs text-amber-900"
            >
              <HelpCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Early Pattern: </span>
                <span>
                  Keep reflecting to reveal stronger themes. With {summaries.length} saved reflection
                  {summaries.length === 1 ? '' : 's'}, initial patterns are emerging below.
                </span>
              </div>
            </div>
          )}
        </header>

        {/* ZERO STATE */}
        {isZeroState ? (
          <div
            id="insight-zero-state"
            className="p-12 text-center bg-white rounded-3xl border border-slate-200 shadow-sm max-w-lg mx-auto my-8"
          >
            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-700 mx-auto mb-4">
              <Compass className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2 font-serif-journal">
              Your map is waiting for your first reflection.
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
              As you engage in reflection conversations and click <strong>"Synthesize Session"</strong>, your private Insight Map will automatically discover recurring themes, emotional evolutions, and recurring commitments.
            </p>
            <button
              id="start-first-reflection-btn"
              onClick={onStartNewReflection}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Start Your First Reflection</span>
            </button>
          </div>
        ) : (
          <>
            {/* 2. HIGHLIGHTED INSIGHT / FRESH SYNTHESIS */}
            <section
              id="highlighted-insight-section"
              className="relative p-6 sm:p-7 bg-white rounded-2xl border border-amber-200/90 shadow-sm overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-100/40 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Core Synthesis
                    </h2>
                    <span className="text-sm font-bold text-slate-900 font-serif-journal">
                      Insight Connecting Your Reflections
                    </span>
                  </div>
                </div>

                <button
                  id="generate-fresh-insight-btn"
                  onClick={handleGenerateFreshInsight}
                  disabled={isGeneratingInsight}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors self-start sm:self-auto"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 text-amber-300 ${
                      isGeneratingInsight ? 'animate-spin' : ''
                    }`}
                  />
                  <span>
                    {isGeneratingInsight ? 'Synthesizing...' : 'Generate Fresh Insight'}
                  </span>
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-sm sm:text-base text-slate-800 font-serif-journal leading-relaxed italic border-l-3 border-amber-500 pl-4 py-1">
                  "{currentInsight.insight}"
                </p>

                {currentInsight.supportingThemes && currentInsight.supportingThemes.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap pt-1">
                    <span className="text-[11px] font-semibold text-slate-500">Supporting Themes:</span>
                    {currentInsight.supportingThemes.map((st, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-medium"
                      >
                        {st}
                      </span>
                    ))}
                  </div>
                )}

                {currentInsight.reflectionQuestion && (
                  <div className="p-3.5 bg-[#FAF9F6] rounded-xl border border-slate-200/80 flex items-start gap-2.5 text-xs text-slate-700">
                    <Compass className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-slate-900 block mb-0.5">
                        Inquiry for your next reflection:
                      </span>
                      <span>{currentInsight.reflectionQuestion}</span>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* 3. RECURRING THEMES */}
            <section id="recurring-themes-section" className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 font-serif-journal">
                    Recurring Themes
                  </h2>
                  <p className="text-xs text-slate-500">
                    Topics that appear frequently across your personal reflections
                  </p>
                </div>
                <span className="text-xs text-slate-500 font-medium">
                  {themes.length} theme{themes.length === 1 ? '' : 's'} mapped
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {themes.map((theme, idx) => (
                  <div
                    key={idx}
                    id={`theme-card-${idx}`}
                    className="p-5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:border-slate-400/80 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] uppercase font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">
                          {theme.sessionCount > 1 ? 'Recurring theme' : 'Recent pattern'}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {theme.lastOccurrenceRelative}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 font-serif-journal mb-1">
                        {theme.name}
                      </h3>

                      <p className="text-[11px] font-medium text-slate-500 mb-3">
                        Appeared across {theme.sessionCount} reflection{theme.sessionCount === 1 ? '' : 's'}
                      </p>

                      <div className="p-3 bg-[#FAF9F6] rounded-xl border border-slate-100 mb-3">
                        <p className="text-xs text-slate-700 italic leading-snug">
                          "{theme.representativeInsight}"
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                      <div className="flex items-center gap-1 flex-wrap">
                        {theme.relatedTopics.slice(0, 2).map((rt, rIdx) => (
                          <span key={rIdx} className="text-[10px] text-slate-500">
                            #{rt}
                          </span>
                        ))}
                      </div>

                      {theme.conversationIds.length > 0 && (
                        <button
                          onClick={() => onOpenConversation(theme.conversationIds[0])}
                          className="text-amber-800 hover:text-amber-900 font-medium flex items-center gap-0.5 transition-colors"
                        >
                          Explore <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. PATTERN TIMELINE & REPEATED ACTIONS (2-Column Grid) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* PATTERN TIMELINE */}
              <section
                id="pattern-timeline-section"
                className="p-6 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-700" />
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 font-serif-journal">
                        Pattern Timeline
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Chronological sequence of reflection themes
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {timeline.length} session{timeline.length === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  {timeline.slice(0, 6).map((event, idx) => (
                    <div
                      key={idx}
                      id={`timeline-event-${idx}`}
                      className="relative group cursor-pointer"
                      onClick={() => onOpenConversation(event.conversationId)}
                    >
                      {/* Timeline dot */}
                      <span className="absolute -left-6 top-1.5 w-2.5 h-2.5 rounded-full bg-amber-500 border-2 border-white shadow-xs group-hover:scale-125 transition-transform" />

                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            {event.displayDate}
                          </span>
                          <h4 className="text-xs font-semibold text-slate-800 group-hover:text-amber-800 transition-colors">
                            {event.title}
                          </h4>
                          <div className="flex items-center gap-1.5 flex-wrap mt-1">
                            {event.themes.map((th, tIdx) => (
                              <span
                                key={tIdx}
                                className="text-[10px] px-2 py-0.5 bg-slate-100 rounded-md text-slate-600 font-medium"
                              >
                                {th}
                              </span>
                            ))}
                          </div>
                        </div>

                        {event.mood && (
                          <span className="text-[10px] text-slate-500 bg-[#FAF9F6] border border-slate-200 px-2 py-0.5 rounded-full shrink-0">
                            {event.mood}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* REPEATED ACTIONS */}
              <section
                id="repeated-actions-section"
                className="p-6 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <Repeat className="w-4 h-4 text-amber-700" />
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 font-serif-journal">
                          Repeated Actions & Intentions
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Intentions that keep appearing across your reflections
                        </p>
                      </div>
                    </div>
                  </div>

                  {repeatedActions.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 bg-slate-50 rounded-xl">
                      <CheckCircle2 className="w-6 h-6 mx-auto mb-1 opacity-50" />
                      <p className="text-xs">No repeated actions detected yet.</p>
                      <p className="text-[10px] mt-1">
                        Synthesize your reflection sessions to surface recurring commitments.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {repeatedActions.map((item, idx) => (
                        <div
                          key={idx}
                          id={`action-item-${idx}`}
                          className="p-3 bg-[#FAF9F6] rounded-xl border border-slate-200/70 hover:border-slate-300 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-800 leading-snug">
                              "{item.action}"
                            </p>
                            <span className="text-[10px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full shrink-0">
                              {item.occurrenceCount > 1
                                ? `Appeared in ${item.occurrenceCount} reflections`
                                : 'Repeated action'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <p className="text-[10px] text-slate-400 italic pt-3 border-t border-slate-100">
                  Notice intentions you return to repeatedly as opportunities for gentle focus.
                </p>
              </section>
            </div>

            {/* 5. REFLECTION MOOD SNAPSHOT */}
            <section
              id="reflection-mood-snapshot-section"
              className="p-6 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-rose-500" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 font-serif-journal">
                      Reflection Mood Snapshot
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      How your reflections have been feeling lately across recent sessions.
                    </p>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 italic">
                  Non-clinical emotional awareness
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
                {moodSnapshot.map((item, idx) => (
                  <div
                    key={idx}
                    id={`mood-item-${idx}`}
                    className="p-3.5 rounded-xl bg-[#FAF9F6] border border-slate-200/80 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800">{item.mood}</span>
                      <span className="text-xs font-bold text-slate-600 font-mono">
                        {item.percentage}%
                      </span>
                    </div>

                    {/* Visual Progress Bar */}
                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-slate-800 rounded-full transition-all duration-500"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>

                    <span className="text-[10px] text-slate-400">
                      {item.count} reflection{item.count === 1 ? '' : 's'}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
};
