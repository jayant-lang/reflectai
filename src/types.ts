export type MessageRole = 'user' | 'assistant' | 'model';

export interface Message {
  id: string;
  conversationId: string;
  userId: string;
  role: MessageRole;
  content: string;
  timestamp: string; // ISO string
  wordCount?: number;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  mood?: string;
  tags?: string[];
  messageCount: number;
  lastMessageSnippet?: string;
  reflectionFocus?: string;
  createdAt: string;
  updatedAt: string;
}

export interface JournalSummary {
  id: string;
  userId: string;
  conversationId: string;
  title: string;
  summary: string;
  keyInsights: string[];
  importantTopics: string[];
  actionItems: string[];
  moodAnalysis?: string;
  createdAt: string;
}

export interface UserProfile {
  userId: string;
  displayName: string;
  email: string;
  photoURL?: string;
  reflectionGoal?: string;
  journalTheme?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatResponse {
  role: 'assistant';
  content: string;
  wordCount: number;
  timestamp: string;
  conversationId: string;
}

export interface ReflectionTheme {
  id: string;
  title: string;
  description: string;
  icon: string;
  starterPrompt: string;
  badge: string;
}

export interface PatternTheme {
  name: string;
  sessionCount: number;
  lastOccurrenceDate: string;
  lastOccurrenceRelative: string;
  representativeInsight: string;
  relatedTopics: string[];
  conversationIds: string[];
}

export interface PatternTimelineEvent {
  date: string;
  displayDate: string;
  title: string;
  themes: string[];
  mood?: string;
  summaryId: string;
  conversationId: string;
}

export interface RepeatedAction {
  action: string;
  occurrenceCount: number;
  lastMentionedDate: string;
}

export interface MoodSnapshotItem {
  mood: string;
  count: number;
  percentage: number;
}

export interface GeneratedInsight {
  insight: string;
  supportingThemes: string[];
  reflectionQuestion: string;
  generatedAt?: string;
}
