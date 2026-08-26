import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Conversation, Message, JournalSummary, UserProfile } from '../types';

/**
 * Validates that userId is present and prevents unauthenticated data leakage
 */
function assertUserOwnership(userId: string) {
  if (!userId || typeof userId !== 'string' || userId.trim() === '') {
    throw new Error('Unauthorized: A valid Firebase User ID is required.');
  }
}

/**
 * Normalizes Firestore errors into clean user messages
 */
function handleFirestoreError(action: string, error: any): never {
  console.error(`Firestore operation failed during ${action}`);
  if (error?.code === 'permission-denied') {
    throw new Error('Access denied: You do not have permission to access these records.');
  }
  if (error?.code === 'unavailable') {
    throw new Error('Database is temporarily unreachable. Your offline data is saved locally.');
  }
  throw new Error(`Database operation failed during ${action}. Please retry.`);
}

// ==========================================
// CONVERSATIONS
// ==========================================

export async function fetchUserConversations(userId: string): Promise<Conversation[]> {
  assertUserOwnership(userId);
  try {
    const convsRef = collection(db, 'users', userId, 'conversations');
    const q = query(convsRef, orderBy('updatedAt', 'desc'), limit(100));
    const snapshot = await getDocs(q);

    const conversations: Conversation[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      conversations.push({
        id: docSnap.id,
        userId,
        title: data.title || 'Untitled Reflection',
        mood: data.mood || 'Reflective',
        tags: data.tags || [],
        messageCount: data.messageCount || 0,
        lastMessageSnippet: data.lastMessageSnippet || '',
        reflectionFocus: data.reflectionFocus || '',
        createdAt: data.createdAt || new Date().toISOString(),
        updatedAt: data.updatedAt || new Date().toISOString(),
      });
    });

    return conversations;
  } catch (err) {
    return handleFirestoreError('fetching conversations', err);
  }
}

export async function createConversation(
  userId: string,
  initialTitle: string = 'New Reflection',
  reflectionFocus: string = 'Open Reflection',
  mood: string = 'Thoughtful'
): Promise<Conversation> {
  assertUserOwnership(userId);
  try {
    const convsRef = collection(db, 'users', userId, 'conversations');
    const newDocRef = doc(convsRef);
    const now = new Date().toISOString();

    const newConversation: Conversation = {
      id: newDocRef.id,
      userId,
      title: initialTitle,
      mood,
      tags: [reflectionFocus],
      messageCount: 0,
      lastMessageSnippet: '',
      reflectionFocus,
      createdAt: now,
      updatedAt: now,
    };

    await setDoc(newDocRef, newConversation);
    return newConversation;
  } catch (err) {
    return handleFirestoreError('creating conversation', err);
  }
}

export async function updateConversation(
  userId: string,
  conversationId: string,
  updates: Partial<Conversation>
): Promise<void> {
  assertUserOwnership(userId);
  try {
    const docRef = doc(db, 'users', userId, 'conversations', conversationId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    return handleFirestoreError('updating conversation', err);
  }
}

export async function deleteConversation(
  userId: string,
  conversationId: string
): Promise<void> {
  assertUserOwnership(userId);
  try {
    // Delete subcollection messages first
    const messagesRef = collection(db, 'users', userId, 'conversations', conversationId, 'messages');
    const msgSnaps = await getDocs(messagesRef);
    const deletePromises = msgSnaps.docs.map((d) => deleteDoc(d.ref));
    await Promise.all(deletePromises);

    // Delete the conversation document
    const convDocRef = doc(db, 'users', userId, 'conversations', conversationId);
    await deleteDoc(convDocRef);
  } catch (err) {
    return handleFirestoreError('deleting conversation', err);
  }
}

// ==========================================
// MESSAGES
// ==========================================

export async function fetchConversationMessages(
  userId: string,
  conversationId: string
): Promise<Message[]> {
  assertUserOwnership(userId);
  try {
    const messagesRef = collection(db, 'users', userId, 'conversations', conversationId, 'messages');
    const q = query(messagesRef, orderBy('timestamp', 'asc'), limit(200));
    const snapshot = await getDocs(q);

    const messages: Message[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      messages.push({
        id: docSnap.id,
        conversationId,
        userId,
        role: data.role || 'user',
        content: data.content || '',
        timestamp: data.timestamp || new Date().toISOString(),
        wordCount: data.wordCount,
      });
    });

    return messages;
  } catch (err) {
    return handleFirestoreError('fetching messages', err);
  }
}

export async function saveMessage(
  userId: string,
  conversationId: string,
  messageData: Omit<Message, 'id'>
): Promise<Message> {
  assertUserOwnership(userId);
  try {
    const messagesRef = collection(db, 'users', userId, 'conversations', conversationId, 'messages');
    const newDocRef = doc(messagesRef);

    const fullMessage: Message = {
      ...messageData,
      id: newDocRef.id,
      conversationId,
      userId,
    };

    await setDoc(newDocRef, fullMessage);

    // Update conversation metadata
    const snippet = messageData.content.slice(0, 120) + (messageData.content.length > 120 ? '...' : '');
    const convRef = doc(db, 'users', userId, 'conversations', conversationId);
    const convSnap = await getDoc(convRef);
    if (convSnap.exists()) {
      const currentCount = convSnap.data()?.messageCount || 0;
      await updateDoc(convRef, {
        messageCount: currentCount + 1,
        lastMessageSnippet: snippet,
        updatedAt: new Date().toISOString(),
      });
    }

    return fullMessage;
  } catch (err) {
    return handleFirestoreError('saving message', err);
  }
}

// ==========================================
// SUMMARIES
// ==========================================

export async function fetchUserSummaries(userId: string): Promise<JournalSummary[]> {
  assertUserOwnership(userId);
  try {
    const summariesRef = collection(db, 'users', userId, 'summaries');
    const q = query(summariesRef, orderBy('createdAt', 'desc'), limit(50));
    const snapshot = await getDocs(q);

    const summaries: JournalSummary[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      summaries.push({
        id: docSnap.id,
        userId,
        conversationId: data.conversationId || '',
        title: data.title || 'Journal Summary',
        summary: data.summary || '',
        keyInsights: data.keyInsights || [],
        importantTopics: data.importantTopics || [],
        actionItems: data.actionItems || [],
        moodAnalysis: data.moodAnalysis || '',
        createdAt: data.createdAt || new Date().toISOString(),
      });
    });

    return summaries;
  } catch (err) {
    return handleFirestoreError('fetching summaries', err);
  }
}

export async function saveJournalSummary(
  userId: string,
  summaryData: Omit<JournalSummary, 'id' | 'userId'>
): Promise<JournalSummary> {
  assertUserOwnership(userId);
  try {
    const summariesRef = collection(db, 'users', userId, 'summaries');
    const newDocRef = doc(summariesRef);

    const fullSummary: JournalSummary = {
      ...summaryData,
      id: newDocRef.id,
      userId,
    };

    await setDoc(newDocRef, fullSummary);
    return fullSummary;
  } catch (err) {
    return handleFirestoreError('saving summary', err);
  }
}

export async function deleteJournalSummary(userId: string, summaryId: string): Promise<void> {
  assertUserOwnership(userId);
  try {
    const docRef = doc(db, 'users', userId, 'summaries', summaryId);
    await deleteDoc(docRef);
  } catch (err) {
    return handleFirestoreError('deleting summary', err);
  }
}

// ==========================================
// USER PROFILE
// ==========================================

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  assertUserOwnership(userId);
  try {
    const profileRef = doc(db, 'users', userId);
    const snap = await getDoc(profileRef);
    if (!snap.exists()) return null;
    return snap.data() as UserProfile;
  } catch (err) {
    return handleFirestoreError('fetching user profile', err);
  }
}

export async function saveUserProfile(userId: string, profileData: Partial<UserProfile>): Promise<void> {
  assertUserOwnership(userId);
  try {
    const profileRef = doc(db, 'users', userId);
    const now = new Date().toISOString();
    await setDoc(
      profileRef,
      {
        ...profileData,
        userId,
        updatedAt: now,
      },
      { merge: true }
    );
  } catch (err) {
    return handleFirestoreError('saving user profile', err);
  }
}
