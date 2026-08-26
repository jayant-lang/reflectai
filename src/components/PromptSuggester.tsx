import React, { useState } from 'react';
import { Sparkles, RefreshCw, Compass, Heart, Target, Brain, Feather, ChevronRight, X } from 'lucide-react';
import { fetchJournalPrompts } from '../services/apiJournal';
import { useAuth } from '../context/AuthContext';

interface PromptSuggesterProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPrompt: (promptText: string) => void;
}

const THEME_CATEGORIES = [
  { id: 'Daily Grounding', label: 'Daily Grounding', icon: Compass },
  { id: 'Emotional Processing', label: 'Emotional Processing', icon: Heart },
  { id: 'Decision & Clarity', label: 'Decision & Clarity', icon: Target },
  { id: 'Self-Awareness & Growth', label: 'Self-Awareness', icon: Brain },
  { id: 'Gratitude & Joy', label: 'Gratitude', icon: Feather },
];

const CURATED_PROMPTS: Record<string, string[]> = {
  'Daily Grounding': [
    'What is one feeling that has been quietly present beneath your busy thoughts today?',
    'If today was an honest mirror, what would it reflect about your current priorities?',
    'What simple sensory experience brought you back to the present moment recently?',
  ],
  'Emotional Processing': [
    'What difficult emotion have you been resisting acknowledging, and what is it trying to protect?',
    'Where in your body are you holding tension, and what thought is tied to it?',
    'If you gave yourself permission to not be completely okay right now, what would you say?',
  ],
  'Decision & Clarity': [
    'What choice are you postponing, and what fear is keeping you on the fence?',
    'If you knew you could not fail and would not disappoint anyone, which path would you take?',
    'What is the next smallest, no-regrets step you could take today?',
  ],
  'Self-Awareness & Growth': [
    'What recurring pattern in your reactions are you starting to notice more clearly?',
    'What story about yourself are you ready to rewrite?',
    'How have you grown over the last six months in a way that others might not see?',
  ],
  'Gratitude & Joy': [
    'Who is someone whose quiet kindness made your life easier recently?',
    'What is an unexpected lesson hidden inside a recent frustration?',
    'What is a quiet comfort you often overlook but deeply cherish?',
  ],
};

export const PromptSuggester: React.FC<PromptSuggesterProps> = ({
  isOpen,
  onClose,
  onSelectPrompt,
}) => {
  const { getIdToken } = useAuth();
  const [activeCategory, setActiveCategory] = useState<string>('Daily Grounding');
  const [prompts, setPrompts] = useState<string[]>(CURATED_PROMPTS['Daily Grounding']);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleCategorySelect = (category: string) => {
    setActiveCategory(category);
    setPrompts(CURATED_PROMPTS[category] || CURATED_PROMPTS['Daily Grounding']);
  };

  const handleGenerateAiPrompts = async () => {
    setIsGenerating(true);
    try {
      const token = await getIdToken();
      if (token) {
        const aiPrompts = await fetchJournalPrompts(token, activeCategory);
        if (aiPrompts && aiPrompts.length > 0) {
          setPrompts(aiPrompts);
        }
      }
    } catch (err) {
      console.warn('Could not generate dynamic prompts, keeping curated list.', err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      id="prompt-suggester-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        id="prompt-suggester-dialog"
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Reflection Spark & Prompts</h2>
              <p className="text-xs text-slate-500">Select a theme to spark meaningful introspection</p>
            </div>
          </div>
          <button
            id="close-prompt-suggester"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Categories Bar */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/70 flex gap-2 overflow-x-auto no-scrollbar">
          {THEME_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                id={`prompt-cat-${cat.id.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => handleCategorySelect(cat.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Prompts list */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-3 flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Questions for {activeCategory}
            </span>
            <button
              id="refresh-ai-prompts-btn"
              onClick={handleGenerateAiPrompts}
              disabled={isGenerating}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 hover:text-amber-800 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>{isGenerating ? 'Generating...' : 'Spark with Gemini'}</span>
            </button>
          </div>

          {prompts.map((promptText, idx) => (
            <div
              key={idx}
              id={`prompt-card-${idx}`}
              onClick={() => {
                onSelectPrompt(promptText);
                onClose();
              }}
              className="group p-4 rounded-xl border border-slate-200 hover:border-slate-400 hover:bg-amber-50/30 transition-all cursor-pointer flex items-start justify-between gap-4"
            >
              <p className="text-sm font-medium text-slate-800 group-hover:text-slate-900 leading-relaxed font-serif-journal">
                "{promptText}"
              </p>
              <div className="w-7 h-7 rounded-full bg-slate-100 group-hover:bg-amber-100 flex items-center justify-center shrink-0 text-slate-400 group-hover:text-amber-800 transition-colors">
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
          <span>Click any prompt to begin journaling in your active session.</span>
          <button
            id="cancel-prompt-btn"
            onClick={onClose}
            className="px-3 py-1.5 font-medium text-slate-600 hover:text-slate-900"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
