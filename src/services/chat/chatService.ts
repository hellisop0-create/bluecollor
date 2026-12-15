import {
  addDoc,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  Unsubscribe,
  increment,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errors';
import { ChatMessage, Conversation } from '../../types/marketplace';
import { sanitizeText, VALIDATION_LIMITS } from '../../utils/validation';

export function buildConversationId(customerId: string, professionalId: string): string {
  return [customerId, professionalId].sort().join('__');
}

export async function ensureConversation(params: {
  customerId: string;
  customerName: string;
  customerPhoto?: string;
  professionalId: string;
  professionalName: string;
  professionalPhoto?: string;
  jobId?: string;
}): Promise<Conversation> {
  const convId = buildConversationId(params.customerId, params.professionalId);
  const path = `conversations/${convId}`;
  try {
    const ref = doc(db, 'conversations', convId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return { id: snap.id, ...(snap.data() as Omit<Conversation, 'id'>) };
    }
    const payload = {
      participantIds: [params.customerId, params.professionalId],
      customerId: params.customerId,
      customerName: sanitizeText(params.customerName, 100),
      customerPhoto: sanitizeText(params.customerPhoto || '', 1000),
      professionalId: params.professionalId,
      professionalName: sanitizeText(params.professionalName, 100),
      professionalPhoto: sanitizeText(params.professionalPhoto || '', 1000),
      jobId: params.jobId || '',
      lastMessage: 'Conversation started',
      lastMessageAt: serverTimestamp(),
      unreadBy: {
        [params.customerId]: 0,
        [params.professionalId]: 0,
      },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    const created = await getDoc(ref);
    return { id: created.id, ...(created.data() as Omit<Conversation, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeUserConversations(
  userId: string,
  onData: (conversations: Conversation[]) => void
): Unsubscribe {
  const path = 'conversations';
  const q = query(
    collection(db, path),
    where('participantIds', 'array-contains', userId),
    orderBy('lastMessageAt', 'desc'),
    limit(30)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Conversation, 'id'>),
      }));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeConversationMessages(
  conversationId: string,
  onData: (messages: ChatMessage[]) => void
): Unsubscribe {
  const path = `conversations/${conversationId}/messages`;
  const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ChatMessage, 'id'>),
      }));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function sendChatMessage(params: {
  conversation: Conversation;
  senderId: string;
  senderName: string;
  text?: string;
  imageUrl?: string;
}): Promise<void> {
  const convId = params.conversation.id;
  const msgPath = `conversations/${convId}/messages`;
  try {
    const cleanText = sanitizeText(params.text || '', VALIDATION_LIMITS.chatMessageMax);
    if (!cleanText && !params.imageUrl) return;

    const otherParticipant = params.conversation.participantIds.find(
      (id) => id !== params.senderId
    );

    await addDoc(collection(db, msgPath), {
      conversationId: convId,
      senderId: params.senderId,
      senderName: sanitizeText(params.senderName, 100),
      text: cleanText,
      imageUrl: params.imageUrl || '',
      readBy: [params.senderId],
      createdAt: serverTimestamp(),
    });

    const summary = cleanText ? cleanText.slice(0, 120) : 'Sent an image';
    const convUpdate: Record<string, unknown> = {
      lastMessage: summary,
      lastMessageAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (otherParticipant) {
      convUpdate[`unreadBy.${otherParticipant}`] = increment(1);
    }
    await updateDoc(doc(db, 'conversations', convId), convUpdate);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, msgPath);
  }
}

export async function markConversationRead(conversationId: string, userId: string): Promise<void> {
  const path = `conversations/${conversationId}`;
  try {
    await updateDoc(doc(db, 'conversations', conversationId), {
      [`unreadBy.${userId}`]: 0,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking read receipt reset
  }
}
