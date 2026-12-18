import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { User } from 'firebase/auth';
import { addDoc, collection, doc, increment, limit, onSnapshot, orderBy, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { db } from '../services/firebase';

type Conversation = { id: string; participantIds: string[]; customerId: string; customerName: string; professionalId: string; professionalName: string; lastMessage?: string; lastMessageAt?: { toDate?: () => Date }; unreadBy?: Record<string, number> };
type Message = { id: string; senderId: string; senderName: string; text?: string; createdAt?: { toDate?: () => Date } };
const c = { card: '#181A20', line: '#262932', text: '#F8F9FA', muted: '#9CA3AF', blue: '#2684FF' };

export function ChatScreen({ user }: { user: User | null }) {
  const [threads, setThreads] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!user?.emailVerified) { setThreads([]); return; }
    return onSnapshot(query(collection(db, 'conversations'), where('participantIds', 'array-contains', user.uid), orderBy('lastMessageAt', 'desc'), limit(30)), snap => setThreads(snap.docs.map(d => ({ id: d.id, ...d.data() } as Conversation))), () => setError('Messages are temporarily unavailable.'));
  }, [user]);
  useEffect(() => {
    if (!selected || !user) { setMessages([]); return; }
    const thread = selected.id;
    void updateDoc(doc(db, 'conversations', thread), { [`unreadBy.${user.uid}`]: 0, updatedAt: serverTimestamp() }).catch(() => {});
    return onSnapshot(query(collection(db, 'conversations', thread, 'messages'), orderBy('createdAt', 'asc'), limit(100)), snap => setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() } as Message))), () => setError('This conversation could not be loaded.'));
  }, [selected?.id, user?.uid]);
  const send = async () => {
    const text = draft.trim();
    if (!selected || !user || !text || busy) return;
    setBusy(true); setError('');
    try {
      await addDoc(collection(db, 'conversations', selected.id, 'messages'), { conversationId: selected.id, senderId: user.uid, senderName: user.displayName || user.email?.split('@')[0] || 'Member', text: text.slice(0, 2000), imageUrl: '', readBy: [user.uid], createdAt: serverTimestamp() });
      const otherId = selected.participantIds.find(id => id !== user.uid);
      await updateDoc(doc(db, 'conversations', selected.id), { lastMessage: text.slice(0, 120), lastMessageAt: serverTimestamp(), updatedAt: serverTimestamp(), ...(otherId ? { [`unreadBy.${otherId}`]: increment(1) } : {}) });
      setDraft('');
    } catch { setError('Message could not be sent. Please try again.'); }
    finally { setBusy(false); }
  };
  if (!user) return <View style={s.page}><Title>Messages</Title><Empty text="Sign in to view messages connected to your bookings." /></View>;
  if (selected) return <View style={s.page}><Pressable onPress={() => setSelected(null)} style={s.back}><Text style={s.link}>‹  All messages</Text></Pressable><Title>{selected.customerId === user.uid ? selected.professionalName : selected.customerName}</Title>
    {!!error && <Text style={s.error}>{error}</Text>}
    <FlatList style={s.list} data={messages} keyExtractor={m => m.id} renderItem={({ item }) => <View style={[s.bubble, item.senderId === user.uid && s.mine]}><Text style={s.sender}>{item.senderId === user.uid ? 'You' : item.senderName}</Text><Text style={s.message}>{item.text || 'Attachment'}</Text><Text style={s.time}>{item.createdAt?.toDate?.().toLocaleString() || ''}</Text></View>} ListEmptyComponent={<Empty text="No messages yet. Start the conversation about your booking." />} />
    <View style={s.composer}><TextInput value={draft} onChangeText={setDraft} placeholder="Write a message…" placeholderTextColor={c.muted} style={s.input} multiline maxLength={2000} /><Pressable disabled={busy || !draft.trim()} onPress={() => void send()} style={[s.send, (busy || !draft.trim()) && { opacity: .55 }]}>{busy ? <ActivityIndicator color="#071018" /> : <Text style={s.sendText}>Send</Text>}</Pressable></View></View>;
  return <View style={s.page}><Text style={s.kicker}>YOUR CONVERSATIONS</Text><Title>Messages</Title>{!!error && <Text style={s.error}>{error}</Text>}
    <ScrollView>{threads.map(t => { const other = t.customerId === user.uid ? t.professionalName : t.customerName; return <Pressable key={t.id} onPress={() => setSelected(t)} style={s.thread}><View style={{ flex: 1 }}><Text style={s.name}>{other || 'Booking conversation'}</Text><Text style={s.preview} numberOfLines={1}>{t.lastMessage || 'Conversation started'}</Text></View>{(t.unreadBy?.[user.uid] || 0) > 0 && <View style={s.badge}><Text style={s.badgeText}>{t.unreadBy?.[user.uid]}</Text></View>}</Pressable>; })}{!threads.length && <Empty text="Conversations become available after a quote is accepted and a booking is created." />}</ScrollView>
  </View>;
}
function Title({ children }: { children: string }) { return <Text style={s.title}>{children}</Text>; }
function Empty({ text }: { text: string }) { return <View style={s.empty}><Text style={s.preview}>{text}</Text></View>; }
const s = StyleSheet.create({ page: { flex: 1, padding: 20, paddingBottom: 10 }, kicker: { color: c.blue, fontWeight: '800', fontSize: 10, letterSpacing: 1.1, marginBottom: 8 }, title: { color: c.text, fontSize: 28, fontWeight: '800', letterSpacing: -0.7, marginBottom: 16 }, thread: { flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, borderRadius: 16, marginBottom: 9 }, name: { color: c.text, fontWeight: '800', fontSize: 14 }, preview: { color: c.muted, fontSize: 12, marginTop: 5, lineHeight: 18 }, badge: { backgroundColor: c.blue, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4 }, badgeText: { color: '#FFFFFF', fontWeight: '900', fontSize: 10 }, empty: { backgroundColor: c.card, borderWidth: 1, borderColor: c.line, borderRadius: 17, padding: 17, marginTop: 12 }, back: { paddingVertical: 6 }, link: { color: c.blue, fontWeight: '700', marginBottom: 10 }, list: { flex: 1 }, bubble: { alignSelf: 'flex-start', maxWidth: '85%', backgroundColor: c.card, borderWidth: 1, borderColor: c.line, borderRadius: 15, padding: 12, marginBottom: 9 }, mine: { alignSelf: 'flex-end', backgroundColor: '#21242C', borderColor: '#262932' }, sender: { color: c.blue, fontWeight: '800', fontSize: 10, marginBottom: 4 }, message: { color: c.text, fontSize: 14 }, time: { color: c.muted, fontSize: 9, marginTop: 5 }, composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingTop: 9, borderTopWidth: 1, borderTopColor: c.line }, input: { flex: 1, color: c.text, backgroundColor: c.card, borderColor: c.line, borderWidth: 1, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 10, maxHeight: 110 }, send: { height: 44, minWidth: 64, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8F9FA', borderRadius: 12 }, sendText: { color: '#0D0E12', fontWeight: '800' }, error: { color: '#EF5350', marginVertical: 8 } });
