import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Send,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  AlertTriangle,
  RotateCcw,
  Compass,
  Edit2,
  Lock,
  Smile,
  ShieldCheck,
  Feather,
} from 'lucide-react';
import { Conversation, Message, JournalSummary } from '../types';
import { sendJournalChat, generateJournalSummary } from '../services/apiJournal';
import { saveMessage, updateConversation, saveJournalSummary } from '../services/firestoreJournal';
import { useAuth } from '../context/AuthContext';
import { PromptSuggester } from './PromptSuggester';
import { SummaryModal } from './SummaryModal';

interface ConversationViewProps {
  conversation: Conversation | null;
  messages: Message[];
  isLoadingMessages: boolean;
  onRefreshConversations: () => void;
  onUpdateConversationLocally: (id: string, updates: Partial<Conversation>) => void;
  onAddMessageLocally: (msg: Message) => void;
  onOpenSecurity: () => void;
  onToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

const REFLECTION_FOCUSES = [
  'Open Journaling',
  'Emotional Clarity',
  'Decision Making',
  'Gratitude & Grounding',
  'Shadow Work & Triggers',
  'Work & Creative Purpose',
];

const MOOD_OPTIONS = ['Thoughtful', 'Anxious', 'Grateful', 'Seeking Clarity', 'Peaceful', 'Overwhelmed'];

export const ConversationView: React.FC<ConversationViewProps> = ({
  conversation,
  messages,
  isLoadingMessages,
  onRefreshConversations,
  onUpdateConversationLocally,
  onAddMessageLocally,
  onOpenSecurity,
  onToast,
}) => {
  const { user, getIdToken } = useAuth();

  const [inputMessage, setInputMessage] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [isSummarizing, setIsSummarizing] = useState<boolean>(false);
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Modals & Drawers
  const [isPromptOpen, setIsPromptOpen] = useState<boolean>(false);
  const [activeSummary, setActiveSummary] = useState<JournalSummary | null>(null);

  // Title Editing State
  const [isEditingTitle, setIsEditingTitle] = useState<boolean>(false);
  const [titleInput, setTitleInput] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (conversation) {
      setTitleInput(conversation.title);
      setErrorBanner(null);
    }
  }, [conversation?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  // Adjust textarea height dynamically
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [inputMessage]);

  if (!conversation) {
    return (
      <div id="no-active-conversation" className="flex-1 h-full flex items-center justify-center p-8 bg-[#FAF9F6]">
        <div className="text-center max-w-md">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 mx-auto mb-4">
            <Feather className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 font-serif-journal mb-1">Your Mind Sanctuary</h2>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            Select an existing reflection session from the sidebar, or create a new session to begin your dialogue with Gemini.
          </p>
        </div>
      </div>
    );
  }

  const handleSaveTitle = async () => {
    if (!titleInput.trim() || !user) return;
    try {
      await updateConversation(user.uid, conversation.id, { title: titleInput.trim() });
      onUpdateConversationLocally(conversation.id, { title: titleInput.trim() });
      setIsEditingTitle(false);
      onToast('Session title updated', 'success');
    } catch (err: any) {
      onToast(err.message || 'Failed to update title', 'error');
    }
  };

  const handleMoodChange = async (mood: string) => {
    if (!user) return;
    try {
      await updateConversation(user.uid, conversation.id, { mood });
      onUpdateConversationLocally(conversation.id, { mood });
      onToast(`Mood updated to "${mood}"`, 'info');
    } catch (err: any) {
      onToast(err.message || 'Failed to update mood', 'error');
    }
  };

  const handleFocusChange = async (focus: string) => {
    if (!user) return;
    try {
      await updateConversation(user.uid, conversation.id, { reflectionFocus: focus });
      onUpdateConversationLocally(conversation.id, { reflectionFocus: focus });
      onToast(`Reflection focus set to "${focus}"`, 'info');
    } catch (err: any) {
      onToast(err.message || 'Failed to update focus', 'error');
    }
  };

  const handleSendMessage = async (customText?: string) => {
    const textToSend = (customText || inputMessage).trim();
    if (!textToSend || isSending || !user) return;

    setErrorBanner(null);
    setLastFailedMessage(null);
    setIsSending(true);

    const tempUserInput = textToSend;
    setInputMessage(''); // optimistic clear, preserved in tempUserInput for retry

    try {
      const token = await getIdToken();
      if (!token) {
        throw new Error('Authentication token expired. Please sign in again.');
      }

      // Step 1: Save User Message in Firestore
      const userMessageObj = await saveMessage(user.uid, conversation.id, {
        conversationId: conversation.id,
        userId: user.uid,
        role: 'user',
        content: tempUserInput,
        timestamp: new Date().toISOString(),
        wordCount: tempUserInput.split(/\s+/).filter(Boolean).length,
      });
      onAddMessageLocally(userMessageObj);

      // Step 2: Request Gemini Assistant Response via backend
      const historyPayload = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const aiReply = await sendJournalChat(token, {
        conversationId: conversation.id,
        message: tempUserInput,
        history: historyPayload,
        reflectionFocus: conversation.reflectionFocus,
      });

      // Step 3: Save Assistant Response in Firestore
      const assistantMessageObj = await saveMessage(user.uid, conversation.id, {
        conversationId: conversation.id,
        userId: user.uid,
        role: 'assistant',
        content: aiReply.content,
        timestamp: aiReply.timestamp || new Date().toISOString(),
        wordCount: aiReply.wordCount,
      });
      onAddMessageLocally(assistantMessageObj);

      // Update conversation timestamp and snippet
      onUpdateConversationLocally(conversation.id, {
        updatedAt: new Date().toISOString(),
        lastMessageSnippet: tempUserInput.slice(0, 100),
        messageCount: messages.length + 2,
      });
    } catch (err: any) {
      console.error('Send message failed');
      // Fail-safe: Restore user's draft so no thoughts are lost
      setInputMessage(tempUserInput);
      setLastFailedMessage(tempUserInput);
      setErrorBanner(err.message || 'Failed to send message. Your draft has been safely preserved.');
    } finally {
      setIsSending(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (!user || messages.length === 0 || isSummarizing) return;
    setIsSummarizing(true);
    setErrorBanner(null);

    try {
      const token = await getIdToken();
      if (!token) throw new Error('Unauthenticated session');

      const rawSummary = await generateJournalSummary(token, {
        conversationId: conversation.id,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
        conversationTitle: conversation.title,
      });

      // Save summary in user's isolated Firestore collection
      const saved = await saveJournalSummary(user.uid, {
        conversationId: conversation.id,
        title: rawSummary.title || conversation.title,
        summary: rawSummary.summary,
        keyInsights: rawSummary.keyInsights || [],
        importantTopics: rawSummary.importantTopics || [],
        actionItems: rawSummary.actionItems || [],
        moodAnalysis: rawSummary.moodAnalysis || conversation.mood,
        createdAt: new Date().toISOString(),
      });

      setActiveSummary(saved);
      onToast('Reflection session synthesized successfully!', 'success');
      onRefreshConversations();
    } catch (err: any) {
      console.error('Summary generation failed');
      setErrorBanner(err.message || 'Failed to synthesize journal session. Please try again.');
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    onToast('Copied to clipboard', 'info');
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div id="conversation-workspace" className="flex-1 h-full flex flex-col bg-[#FAF9F6] relative">
      {/* Top Header Bar */}
      <header className="px-5 py-3.5 border-b border-slate-200/90 bg-white flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-2xs">
        {/* Left: Title & Focus */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="min-w-0">
            {isEditingTitle ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  id="edit-session-title-input"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
                  autoFocus
                  className="px-2.5 py-1 text-sm font-bold border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-400"
                />
                <button
                  id="save-session-title-btn"
                  onClick={handleSaveTitle}
                  className="px-2.5 py-1 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800"
                >
                  Save
                </button>
                <button
                  onClick={() => setIsEditingTitle(false)}
                  className="px-2 py-1 text-slate-500 text-xs hover:text-slate-800"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group">
                <h1 className="text-base sm:text-lg font-bold text-slate-900 font-serif-journal truncate">
                  {conversation.title}
                </h1>
                <button
                  id="trigger-edit-title-btn"
                  onClick={() => setIsEditingTitle(true)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-slate-700 transition-opacity"
                  title="Rename session"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Subtitle / Focus selection */}
            <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 flex-wrap">
              <span className="flex items-center gap-1">
                <Compass className="w-3 h-3 text-amber-600" />
                <select
                  id="reflection-focus-select"
                  value={conversation.reflectionFocus || 'Open Journaling'}
                  onChange={(e) => handleFocusChange(e.target.value)}
                  className="bg-transparent border-0 font-medium text-slate-700 text-xs focus:ring-0 cursor-pointer hover:text-slate-900"
                >
                  {REFLECTION_FOCUSES.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Smile className="w-3 h-3 text-slate-400" />
                <select
                  id="reflection-mood-select"
                  value={conversation.mood || 'Thoughtful'}
                  onChange={(e) => handleMoodChange(e.target.value)}
                  className="bg-transparent border-0 font-medium text-slate-700 text-xs focus:ring-0 cursor-pointer hover:text-slate-900"
                >
                  {MOOD_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <button
            id="synthesize-session-btn"
            onClick={handleGenerateSummary}
            disabled={isSummarizing || messages.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 shadow-2xs transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            title="Generate a structured executive synthesis of this reflection"
          >
            <Sparkles className={`w-3.5 h-3.5 text-amber-600 ${isSummarizing ? 'animate-spin' : ''}`} />
            <span>{isSummarizing ? 'Synthesizing...' : 'Synthesize Session'}</span>
          </button>

          <button
            id="header-security-badge"
            onClick={onOpenSecurity}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors"
            title="Inspect Security & Isolation Architecture"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Private & Owner-Bound</span>
          </button>
        </div>
      </header>

      {/* Error / Resilience Banner */}
      {errorBanner && (
        <div
          id="conversation-error-banner"
          className="mx-5 mt-3 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between gap-3 text-xs text-rose-900 shadow-2xs"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorBanner}</span>
          </div>
          {lastFailedMessage && (
            <button
              id="retry-failed-message-btn"
              onClick={() => handleSendMessage(lastFailedMessage)}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-rose-100 text-rose-700 font-semibold rounded-lg border border-rose-300 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-6">
        {isLoadingMessages ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
            <RefreshCw className="w-5 h-5 animate-spin" />
            <span className="text-xs">Loading reflection history...</span>
          </div>
        ) : messages.length === 0 ? (
          /* Empty Reflection Canvas */
          <div className="py-10 max-w-xl mx-auto text-center space-y-6">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-700 mx-auto">
              <Feather className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-serif-journal mb-1">
                Begin Your Reflection
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed max-w-md mx-auto">
                Write freely. ReflectAI listens without judgment, reflects emotional nuance, and helps you untangle complex thoughts with deliberate inquiry.
              </p>
            </div>

            {/* Quick Starters */}
            <div className="space-y-2 text-left">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1">
                Suggested Opening Questions:
              </span>
              {[
                'What is the most honest thought occupying my mind today?',
                'I am feeling conflicted about a choice in front of me...',
                'What does peace look like for me right now?',
              ].map((starter, idx) => (
                <button
                  key={idx}
                  id={`starter-prompt-${idx}`}
                  onClick={() => handleSendMessage(starter)}
                  className="w-full p-3 bg-white hover:bg-amber-50/40 border border-slate-200 hover:border-amber-300 rounded-xl text-xs font-serif-journal text-slate-700 hover:text-slate-900 transition-all text-left shadow-2xs"
                >
                  "{starter}"
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Message List */
          messages.map((m) => {
            const isUser = m.role === 'user';
            return (
              <div
                key={m.id}
                id={`message-bubble-${m.id}`}
                className={`flex gap-3.5 max-w-3xl ${isUser ? 'ml-auto justify-end' : 'mr-auto justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-900 text-amber-300 flex items-center justify-center font-serif-journal font-bold text-xs shrink-0 shadow-xs mt-0.5">
                    R
                  </div>
                )}

                <div
                  className={`group relative p-4 sm:p-5 rounded-2xl transition-all shadow-2xs ${
                    isUser
                      ? 'bg-slate-900 text-white rounded-br-xs max-w-xl'
                      : 'bg-white border border-slate-200/90 text-slate-800 rounded-bl-xs w-full'
                  }`}
                >
                  {/* Role & Time metadata */}
                  <div className="flex items-center justify-between gap-3 text-[11px] mb-2 pb-1.5 border-b border-white/10 dark:border-slate-100">
                    <span className={`font-semibold ${isUser ? 'text-slate-300' : 'text-slate-700'}`}>
                      {isUser ? 'You' : 'ReflectAI'}
                    </span>
                    <div className="flex items-center gap-2 opacity-70">
                      <span>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <button
                        id={`copy-msg-${m.id}`}
                        onClick={() => handleCopyMessage(m.id, m.content)}
                        className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-amber-300 transition-opacity"
                        title="Copy text"
                      >
                        {copiedId === m.id ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Message Content */}
                  {isUser ? (
                    <div className="text-sm font-serif-journal whitespace-pre-wrap leading-relaxed">
                      {m.content}
                    </div>
                  ) : (
                    <div className="journal-prose">
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center font-semibold text-xs shrink-0 mt-0.5">
                    {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Typing indicator */}
        {isSending && (
          <div className="flex gap-3 max-w-md items-center text-slate-500 text-xs">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-amber-300 flex items-center justify-center font-serif-journal font-bold text-xs shrink-0 shadow-xs">
              R
            </div>
            <div className="p-3.5 bg-white border border-slate-200 rounded-2xl rounded-bl-xs flex items-center gap-2 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce [animation-delay:0.4s]" />
              <span className="text-[11px] font-serif-journal text-slate-600 pl-1">
                Reflecting deeply...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Composer Bar */}
      <footer className="p-4 sm:p-5 bg-white border-t border-slate-200/90 shadow-lg">
        <div className="max-w-4xl mx-auto space-y-2">
          {/* Quick toolbar */}
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <div className="flex items-center gap-2">
              <button
                id="open-prompt-suggester-btn"
                onClick={() => setIsPromptOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 font-medium transition-colors text-[11px]"
              >
                <Sparkles className="w-3 h-3 text-amber-600" />
                <span>Prompt Spark</span>
              </button>

              <span className="text-[11px] hidden sm:inline text-slate-400">
                Shift + Enter for new line • Enter to send
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11px]">
              <span className={`${inputMessage.length > 5000 ? 'text-rose-600 font-bold' : 'text-slate-400'}`}>
                {inputMessage.length} / 6000
              </span>
            </div>
          </div>

          {/* Textarea container */}
          <div className="relative flex items-end gap-2 bg-[#FAF9F6] border border-slate-300 focus-within:border-slate-500 focus-within:ring-2 focus-within:ring-slate-300/60 rounded-2xl p-2 transition-all">
            <textarea
              ref={textareaRef}
              id="journal-input-textarea"
              rows={2}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="What thoughts are moving through you today? Express freely..."
              disabled={isSending}
              className="flex-1 bg-transparent resize-none border-0 text-sm font-serif-journal text-slate-900 placeholder:text-slate-400 focus:ring-0 focus:outline-none p-1.5 max-h-48 leading-relaxed"
            />

            <button
              id="send-message-btn"
              onClick={() => handleSendMessage()}
              disabled={!inputMessage.trim() || isSending}
              className="p-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl disabled:opacity-40 disabled:hover:bg-slate-900 transition-all shrink-0 shadow-xs"
              aria-label="Send reflection message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </footer>

      {/* Prompts Drawer */}
      <PromptSuggester
        isOpen={isPromptOpen}
        onClose={() => setIsPromptOpen(false)}
        onSelectPrompt={(text) => {
          setInputMessage(text);
          if (textareaRef.current) textareaRef.current.focus();
        }}
      />

      {/* Summary Modal */}
      <SummaryModal
        summary={activeSummary}
        isOpen={Boolean(activeSummary)}
        onClose={() => setActiveSummary(null)}
        onToast={onToast}
      />
    </div>
  );
};
