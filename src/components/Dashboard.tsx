import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Conversation, Message, JournalSummary } from '../types';
import {
  fetchUserConversations,
  createConversation,
  deleteConversation,
  fetchConversationMessages,
  fetchUserSummaries,
  deleteJournalSummary,
} from '../services/firestoreJournal';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { ConversationView } from './ConversationView';
import { SummariesView } from './SummariesView';
import { InsightMapView } from './InsightMapView';
import { SecurityDrawer } from './SecurityDrawer';
import { ToastContainer, ToastMessage } from './Toast';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'journal' | 'summaries' | 'insights'>('journal');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [summaries, setSummaries] = useState<JournalSummary[]>([]);

  const [isLoadingConversations, setIsLoadingConversations] = useState<boolean>(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [isSecurityDrawerOpen, setIsSecurityDrawerOpen] = useState<boolean>(false);

  // Toast notification state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 6);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load initial conversations & summaries
  const loadConversations = useCallback(async () => {
    if (!user) return;
    setIsLoadingConversations(true);
    try {
      const convs = await fetchUserConversations(user.uid);
      setConversations(convs);

      // Auto-select first conversation if none selected
      if (convs.length > 0 && !activeConversationId) {
        setActiveConversationId(convs[0].id);
      } else if (convs.length === 0) {
        // Automatically create a friendly starter reflection if brand new
        const starter = await createConversation(
          user.uid,
          'Initial Reflection',
          'Open Journaling',
          'Thoughtful'
        );
        setConversations([starter]);
        setActiveConversationId(starter.id);
      }
    } catch (err: any) {
      console.error('Failed to load reflections');
      addToast(err.message || 'Could not load previous reflections', 'error');
    } finally {
      setIsLoadingConversations(false);
    }
  }, [user, activeConversationId, addToast]);

  const loadSummaries = useCallback(async () => {
    if (!user) return;
    try {
      const summs = await fetchUserSummaries(user.uid);
      setSummaries(summs);
    } catch (err: any) {
      console.error('Failed to load summaries');
    }
  }, [user]);

  useEffect(() => {
    loadConversations();
    loadSummaries();
  }, [loadConversations, loadSummaries]);

  // Load messages for selected conversation
  useEffect(() => {
    if (!user || !activeConversationId) {
      setMessages([]);
      return;
    }

    let isMounted = true;
    const loadMessages = async () => {
      setIsLoadingMessages(true);
      try {
        const msgs = await fetchConversationMessages(user.uid, activeConversationId);
        if (isMounted) setMessages(msgs);
      } catch (err: any) {
        if (isMounted) {
          console.error('Failed to load conversation history');
          addToast(err.message || 'Could not load conversation history', 'error');
        }
      } finally {
        if (isMounted) setIsLoadingMessages(false);
      }
    };

    loadMessages();
    return () => {
      isMounted = false;
    };
  }, [user, activeConversationId, addToast]);

  // Handle New Conversation
  const handleNewConversation = async (reflectionFocus: string = 'Open Journaling') => {
    if (!user) return;
    try {
      const newConv = await createConversation(
        user.uid,
        `Reflection ${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`,
        reflectionFocus,
        'Thoughtful'
      );
      setConversations((prev) => [newConv, ...prev]);
      setActiveConversationId(newConv.id);
      setActiveTab('journal');
      addToast('Created new reflection canvas', 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to create new reflection', 'error');
    }
  };

  // Handle Delete Conversation
  const handleDeleteConversation = async (id: string) => {
    if (!user) return;
    try {
      await deleteConversation(user.uid, id);
      const remaining = conversations.filter((c) => c.id !== id);
      setConversations(remaining);

      if (activeConversationId === id) {
        if (remaining.length > 0) {
          setActiveConversationId(remaining[0].id);
        } else {
          setActiveConversationId(null);
        }
      }
      addToast('Reflection session deleted', 'info');
    } catch (err: any) {
      addToast(err.message || 'Failed to delete conversation', 'error');
    }
  };

  // Handle Delete Summary
  const handleDeleteSummary = async (summaryId: string) => {
    if (!user) return;
    try {
      await deleteJournalSummary(user.uid, summaryId);
      setSummaries((prev) => prev.filter((s) => s.id !== summaryId));
      addToast('Summary deleted', 'info');
    } catch (err: any) {
      addToast(err.message || 'Failed to delete summary', 'error');
    }
  };

  const handleUpdateConversationLocally = (id: string, updates: Partial<Conversation>) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  };

  const handleAddMessageLocally = (msg: Message) => {
    setMessages((prev) => [...prev, msg]);
  };

  const activeConversation = conversations.find((c) => c.id === activeConversationId) || null;

  return (
    <div id="dashboard-root" className="h-screen flex flex-col bg-[#FAF9F6] text-slate-900 overflow-hidden">
      {/* Top Navbar */}
      <Navbar
        onToggleSidebarMobile={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        onOpenSecurity={() => setIsSecurityDrawerOpen(true)}
      />

      {/* Main Workspace Layout (Sidebar + Active View) */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          conversations={conversations}
          activeConversationId={activeConversationId}
          activeTab={activeTab}
          onSelectConversation={(id) => {
            setActiveConversationId(id);
            setActiveTab('journal');
          }}
          onNewConversation={handleNewConversation}
          onDeleteConversation={handleDeleteConversation}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            if (tab === 'summaries' || tab === 'insights') {
              loadSummaries();
            }
          }}
          onOpenSecurity={() => setIsSecurityDrawerOpen(true)}
          isOpenMobile={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        <main className="flex-1 flex flex-col h-full overflow-hidden">
          {activeTab === 'journal' ? (
            <ConversationView
              conversation={activeConversation}
              messages={messages}
              isLoadingMessages={isLoadingMessages}
              onRefreshConversations={loadConversations}
              onUpdateConversationLocally={handleUpdateConversationLocally}
              onAddMessageLocally={handleAddMessageLocally}
              onOpenSecurity={() => setIsSecurityDrawerOpen(true)}
              onToast={addToast}
            />
          ) : activeTab === 'summaries' ? (
            <SummariesView
              summaries={summaries}
              onDeleteSummary={handleDeleteSummary}
              onOpenConversation={(convId) => {
                setActiveConversationId(convId);
                setActiveTab('journal');
              }}
              onToast={addToast}
            />
          ) : (
            <InsightMapView
              summaries={summaries}
              onOpenConversation={(convId) => {
                setActiveConversationId(convId);
                setActiveTab('journal');
              }}
              onStartNewReflection={() => handleNewConversation()}
              onToast={addToast}
            />
          )}
        </main>
      </div>

      {/* Security Inspector Drawer */}
      <SecurityDrawer
        isOpen={isSecurityDrawerOpen}
        onClose={() => setIsSecurityDrawerOpen(false)}
      />

      {/* Toast notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
