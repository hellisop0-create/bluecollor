import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { User } from 'firebase/auth';
import { collection, doc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';
import { db } from '../services/firebase';
const C = { card: '#181A20', line: '#262932', text: '#F8F9FA', muted: '#9CA3AF', blue: '#2684FF' };
type Row = { id: string; title?: string; jobTitle?: string; professionalName?: string; professionalId?: string; customerId?: string; customerName?: string; jobId?: string; reviewed?: boolean; status?: string; appointmentDate?: string; categoryName?: string };
export function ActivityScreen({ user, kind }: { user: User | null; kind: 'Jobs' | 'Bookings'; }) {
  const [rows, setRows] = useState<Row[]>([]); const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(''); const [reviewId, setReviewId] = useState(''); const [rating, setRating] = useState(5); const [comment, setComment] = useState(''); const [notice, setNotice] = useState('');
  useEffect(() => {
    let live = true;
    if (!user || !user.emailVerified) { setRows([]); return; }
    setLoading(true);
    const load = async () => {
      try {
        const requests = kind === 'Jobs'
          ? [getDocs(query(collection(db, 'jobs'), where('customerId', '==', user.uid), orderBy('createdAt', 'desc'), limit(25)))]
          : [
              getDocs(query(collection(db, 'bookings'), where('customerId', '==', user.uid), orderBy('createdAt', 'desc'), limit(25))),
              getDocs(query(collection(db, 'bookings'), where('professionalId', '==', user.uid), orderBy('createdAt', 'desc'), limit(25))),
            ];
        const result = await Promise.all(requests);
        if (!live) return;
        const map = new Map<string, Row>();
        result.forEach(snap => snap.docs.forEach(d => map.set(d.id, { id: d.id, ...d.data() } as Row)));
        setRows([...map.values()]);
      } catch (error) { console.warn(`Could not load ${kind.toLowerCase()}`, error); }
      finally { if (live) setLoading(false); }
    };
    void load(); return () => { live = false; };
  }, [user, kind]);
  const setStatus = async (row: Row, status: string) => { setBusyId(row.id); setNotice(''); try { await updateDoc(doc(db, 'bookings', row.id), { status, updatedAt: serverTimestamp() }); setRows(current => current.map(item => item.id === row.id ? { ...item, status } : item)); } catch { setNotice('Booking update failed. Please try again.'); } finally { setBusyId(''); } };
  const sendReview = async (row: Row) => { if (!user || !row.jobId || !row.professionalId) return; setBusyId(row.id); try { await setDoc(doc(db, 'reviews', row.id), { bookingId: row.id, jobId: row.jobId, customerId: user.uid, customerName: user.displayName || user.email?.split('@')[0] || 'Kaarshud member', professionalId: row.professionalId, rating, comment: comment.trim().slice(0, 1200), status: 'approved', createdAt: serverTimestamp() }); await updateDoc(doc(db, 'bookings', row.id), { reviewed: true, updatedAt: serverTimestamp() }); setRows(current => current.map(item => item.id === row.id ? { ...item, reviewed: true } : item)); setReviewId(''); setComment(''); setNotice('Thanks for your review.'); } catch { setNotice('Review could not be submitted. Please try again.'); } finally { setBusyId(''); } };
  return <ScrollView contentContainerStyle={s.page}><Text style={s.kicker}>{kind === 'Jobs' ? 'YOUR PROJECTS' : 'YOUR SCHEDULE'}</Text><Text style={s.heading}>{kind}</Text>{!!notice && <Text style={s.notice}>{notice}</Text>}
    {!user ? <Empty title="Sign in to continue" body="Your activity is saved securely to your account." /> : loading ? <ActivityIndicator color={C.blue} style={{ marginTop: 35 }} /> : rows.length ? rows.map(row => <View key={row.id} style={s.card}><View style={{ flex: 1 }}><Text style={s.title}>{row.title || row.jobTitle || 'Booking'}</Text><Text style={s.meta}>{row.categoryName || row.professionalName || row.customerName || 'Kaarshud marketplace'}{row.appointmentDate ? ` · ${row.appointmentDate}` : ''}</Text></View><Text style={s.status}>{row.status || 'active'}</Text>{kind === 'Bookings' && !['completed', 'cancelled'].includes(row.status || '') ? <View style={s.actions}>{row.status === 'confirmed' ? <Action label="Start" busy={busyId === row.id} onPress={() => void setStatus(row, 'in_progress')} /> : null}{row.status === 'in_progress' ? <Action label="Complete" busy={busyId === row.id} onPress={() => void setStatus(row, 'completed')} /> : null}<Action label="Cancel" busy={busyId === row.id} onPress={() => void setStatus(row, 'cancelled')} /></View> : null}{kind === 'Bookings' && row.status === 'completed' && !row.reviewed && row.customerId === user.uid ? <Pressable style={s.reviewLink} onPress={() => setReviewId(row.id)}><Text style={s.reviewText}>Leave a review</Text></Pressable> : null}{reviewId === row.id ? <View style={s.reviewBox}><Text style={s.title}>Rate your experience</Text><View style={s.actions}>{[1, 2, 3, 4, 5].map(n => <Pressable key={n} onPress={() => setRating(n)}><Text style={[s.star, n <= rating && s.starOn]}>★</Text></Pressable>)}</View><TextInput value={comment} onChangeText={setComment} placeholder="Add a comment (optional)" placeholderTextColor={C.muted} multiline maxLength={1200} style={s.input} /><View style={s.actions}><Action label="Submit review" busy={busyId === row.id} onPress={() => void sendReview(row)} /><Action label="Close" onPress={() => setReviewId('')} /></View></View> : null}</View>) : <Empty title={kind === 'Jobs' ? 'No projects yet' : 'No bookings yet'} body={kind === 'Jobs' ? 'Post a job and compare quotes from trusted local professionals.' : 'Once a quote is accepted, your appointment will appear here.'} />}
  </ScrollView>;
}
function Empty({ title, body }: { title: string; body: string }) { return <View style={s.empty}><Text style={s.spark}>✦</Text><Text style={s.title}>{title}</Text><Text style={s.meta}>{body}</Text></View>; }
function Action({ label, busy, onPress }: { label: string; busy?: boolean; onPress: () => void }) { return <Pressable disabled={busy} onPress={onPress} style={s.action}>{busy ? <ActivityIndicator color={C.blue} size="small" /> : <Text style={s.actionText}>{label}</Text>}</Pressable>; }
const s = StyleSheet.create({ page: { padding: 20, paddingBottom: 36 }, kicker: { color: C.blue, fontSize: 10, fontWeight: '800', letterSpacing: 1.1, marginBottom: 9 }, heading: { color: C.text, fontSize: 29, fontWeight: '800', letterSpacing: -0.8, marginBottom: 18 }, card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 17, padding: 15, marginBottom: 9 }, title: { color: C.text, fontSize: 14, fontWeight: '800' }, meta: { color: C.muted, fontSize: 11, lineHeight: 17, marginTop: 5 }, status: { color: C.blue, fontSize: 10, fontWeight: '800', textTransform: 'capitalize', marginTop: 8 }, empty: { backgroundColor: C.card, borderColor: C.line, borderWidth: 1, borderRadius: 20, padding: 18, marginTop: 15 }, spark: { color: C.blue, fontSize: 22, marginBottom: 10 }, actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 10 }, action: { borderRadius: 11, backgroundColor: '#21242C', paddingHorizontal: 12, paddingVertical: 9, minHeight: 34 }, actionText: { color: C.text, fontWeight: '800', fontSize: 11 }, reviewLink: { alignSelf: 'flex-start', marginTop: 10 }, reviewText: { color: C.blue, fontWeight: '800', fontSize: 12 }, reviewBox: { width: '100%', marginTop: 14, paddingTop: 13, borderTopWidth: 1, borderTopColor: C.line }, star: { color: C.line, fontSize: 24 }, starOn: { color: '#F5B942' }, input: { minHeight: 70, color: C.text, backgroundColor: '#14161B', borderColor: C.line, borderWidth: 1, borderRadius: 12, padding: 11, textAlignVertical: 'top', marginTop: 9 }, notice: { color: '#22C55E', marginBottom: 10 } });
