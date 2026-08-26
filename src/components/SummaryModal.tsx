import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Tag,
  ArrowRight,
  Copy,
  Check,
  Download,
  Trash2,
  X,
  Heart,
  Calendar,
} from 'lucide-react';
import { JournalSummary } from '../types';

interface SummaryModalProps {
  summary: JournalSummary | null;
  isOpen: boolean;
  onClose: () => void;
  onDelete?: (summaryId: string) => void;
  onToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

export const SummaryModal: React.FC<SummaryModalProps> = ({
  summary,
  isOpen,
  onClose,
  onDelete,
  onToast,
}) => {
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen || !summary) return null;

  const handleCopyMarkdown = () => {
    const md = `# ${summary.title}
*Synthesized on ${new Date(summary.createdAt).toLocaleDateString()}*

## Executive Reflection
${summary.summary}

## Key Insights
${summary.keyInsights.map((ki) => `- ${ki}`).join('\n')}

## Important Themes
${summary.importantTopics.map((it) => `- ${it}`).join('\n')}

## Action Commitments
${summary.actionItems.map((ai) => `- [ ] ${ai}`).join('\n')}

${summary.moodAnalysis ? `\n*Mood Essence: ${summary.moodAnalysis}*` : ''}
`;

    navigator.clipboard.writeText(md);
    setCopied(true);
    onToast('Synthesis copied to clipboard as formatted Markdown', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const md = `# ${summary.title}\n\n${summary.summary}\n\n## Key Insights\n${summary.keyInsights
      .map((k) => `- ${k}`)
      .join('\n')}\n\n## Action Items\n${summary.actionItems
      .map((a) => `- [ ] ${a}`)
      .join('\n')}\n`;
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${summary.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-synthesis.md`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Markdown journal file downloaded', 'success');
  };

  return (
    <div
      id="summary-modal-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        id="summary-modal-card"
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 bg-[#FAF9F6] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-amber-100/70 border border-amber-200 flex items-center justify-center text-amber-800 shrink-0 mt-0.5">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                  AI Journal Synthesis
                </span>
                {summary.moodAnalysis && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                    <Heart className="w-3 h-3 text-rose-500" />
                    {summary.moodAnalysis}
                  </span>
                )}
              </div>
              <h2 className="text-xl font-bold text-slate-900 font-serif-journal">{summary.title}</h2>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>{new Date(summary.createdAt).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
            </div>
          </div>
          <button
            id="close-summary-modal"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Executive Summary */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Synthesis & Reflection
            </h3>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-700 text-sm leading-relaxed font-serif-journal">
              {summary.summary}
            </div>
          </div>

          {/* Key Insights */}
          {summary.keyInsights && summary.keyInsights.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Key Breakthroughs & Insights
              </h3>
              <div className="space-y-2">
                {summary.keyInsights.map((insight, idx) => (
                  <div
                    key={idx}
                    id={`insight-${idx}`}
                    className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-100 flex items-start gap-2.5 text-xs font-medium text-slate-800 leading-normal"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                    <span>{insight}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Important Topics */}
          {summary.importantTopics && summary.importantTopics.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-slate-500" />
                Thematic Areas
              </h3>
              <div className="flex flex-wrap gap-2">
                {summary.importantTopics.map((topic, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 text-xs font-medium bg-slate-100 text-slate-700 rounded-md border border-slate-200"
                  >
                    #{topic}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action Items */}
          {summary.actionItems && summary.actionItems.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
                Action Commitments & Inquiries
              </h3>
              <div className="space-y-2">
                {summary.actionItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-amber-50/40 border border-amber-200/60 flex items-start gap-2 text-xs font-medium text-slate-800"
                  >
                    <input
                      type="checkbox"
                      id={`action-item-check-${idx}`}
                      className="mt-0.5 rounded text-amber-600 focus:ring-amber-500 h-3.5 w-3.5 border-slate-300"
                    />
                    <label htmlFor={`action-item-check-${idx}`} className="cursor-pointer leading-normal">
                      {item}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              id="copy-summary-btn"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors shadow-sm"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
            </button>
            <button
              id="download-summary-btn"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .MD</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {onDelete && (
              <button
                id="delete-summary-btn"
                onClick={() => {
                  if (confirm('Are you sure you want to delete this journal summary?')) {
                    onDelete(summary.id);
                    onClose();
                  }
                }}
                className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                title="Delete summary"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              id="close-summary-footer-btn"
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
