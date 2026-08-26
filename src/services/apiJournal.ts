import { ChatResponse, JournalSummary, GeneratedInsight } from '../types';

export interface ChatPayload {
  conversationId: string;
  message: string;
  history: Array<{ role: string; content: string }>;
  reflectionFocus?: string;
}

export async function sendJournalChat(
  token: string,
  payload: ChatPayload
): Promise<ChatResponse> {
  const response = await fetch('/api/journal/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorDetail = 'Failed to connect to reflection assistant.';
    try {
      const data = await response.json();
      if (data.error) errorDetail = data.error;
    } catch {
      // Fallback
    }
    throw new Error(errorDetail);
  }

  return response.json();
}

export async function generateJournalSummary(
  token: string,
  payload: {
    conversationId: string;
    conversationTitle?: string;
    messages?: Array<{ role: string; content: string }>;
  }
): Promise<Omit<JournalSummary, 'id' | 'userId'>> {
  const { conversationId, conversationTitle } = payload;
  const response = await fetch('/api/journal/summarize', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ conversationId, conversationTitle }),
  });

  if (!response.ok) {
    let errorDetail = 'Failed to synthesize journal session.';
    try {
      const data = await response.json();
      if (data.error) errorDetail = data.error;
    } catch {
      // Fallback
    }
    throw new Error(errorDetail);
  }

  return response.json();
}

export async function fetchJournalPrompts(
  token: string,
  category?: string,
  currentMood?: string
): Promise<string[]> {
  try {
    const response = await fetch('/api/journal/prompts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ category, currentMood }),
    });

    if (!response.ok) {
      throw new Error('Failed to generate prompts');
    }

    const data = await response.json();
    return data.prompts || [];
  } catch {
    return [
      'What emotions have felt most dominant in your thoughts today?',
      'What is an expectation you have been placing on yourself that you could soften?',
      'What moment brought you a feeling of presence or gratitude recently?',
      'What truth have you been avoiding expressing to yourself?',
    ];
  }
}

export async function generateInsightSynthesis(
  token: string
): Promise<GeneratedInsight> {
  const response = await fetch('/api/journal/insight', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({}),
  });

  if (!response.ok) {
    let errorDetail = 'Failed to generate pattern synthesis.';
    try {
      const data = await response.json();
      if (data.error) errorDetail = data.error;
    } catch {
      // Fallback
    }
    throw new Error(errorDetail);
  }

  return response.json();
}
