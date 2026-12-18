import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { User } from 'firebase/auth';
import { addDoc, collection, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, where } from 'firebase/firestore';
import { db } from '../services/firebase';
const c = { card: '#181A20', line: '#262932', text: '#F8F9FA', muted: '#9CA3AF', blue: '#2684FF', green: '#22C55E' };
type Job = { id: string; customerId: string; title: string; categoryId: string; categoryName: string; description: string; approximateLocation: string; postcode: string; status: string };
type Pro = { status: string; categoryId: string; categoryName: string; fullName: string; photoUrl?: string; level: number; averageRating: number; available: boolean };
export function ProfessionalJobsScreen({ user }: { user: User }) {
  const [pro, setPro] = useState<Pro | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selected, setSelected] = useState<Job | null>(null);
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('2-3 days');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let live = true;
    const load = async () => {
      try {
        const profile = await getDoc(doc(db, 'professionals', user.uid));
        if (!profile.exists()) { if (live) setPro(null); return; }
        const data = profile.data() as Pro;
        if (live) setPro(data);
        if (data.status !== 'approved' || !data.available) return;
        const snap = await getDocs(query(collection(db, 'jobs'), where('status', 'in', ['open', 'quoted']), orderBy('createdAt', 'desc'), limit(40)));
        if (live) setJobs(snap.docs.map(d => ({ id: d.id, ...d.data() } as Job)).filter(job => job.customerId !== user.uid && job.categoryId === data.categoryId));
      } catch (error) { console.warn('Professional job feed could not load', error); }
      finally { if (live) setLoading(false); }
    };
    void load(); return () => { live = false; };
  }, [user]);
  const sendQuote = async () => {
    if (!pro || !selected) return;
    const amount = Number(price.replace(',', '.'));
    if (!user.emailVerified || !Number.isFinite(amount) || amount <= 0 || amount > 1000000 || duration.trim().length < 2 || message.trim().length < 5) {
      Alert.alert('Check your quote', 'Enter a valid price, estimated duration, and a short message.'); return;
    }
    setBusy(true);
    try {
      await addDoc(collection(db, 'quotes'), {
        jobId: selected.id, jobTitle: selected.title, customerId: selected.customerId,
        professionalId: user.uid, professionalName: pro.fullName || user.displayName || 'Professional',
        professionalPhoto: pro.photoUrl || user.photoURL || '', professionalLevel: pro.level || 0,
        professionalRating: pro.averageRating || 0, price: amount, priceCents: Math.round(amount * 100),
        currency: 'EUR', estimatedDuration: duration.trim(), description: message.trim(),
        status: 'pending', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
      setJobs(current => current.filter(job => job.id !== selected.id)); setSelected(null); setPrice(''); setMessage('');
      Alert.alert('Quote sent', 'The customer can now review your quote.');
    } catch { Alert.alert('Quote not sent', 'Please try again in a moment.'); }
    finally { setBusy(false); }
  };
  return <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
    <Text style={s.kicker}>PROFESSIONAL WORK</Text><Text style={s.heading}>Matching jobs</Text>
    {!pro ? <Empty title="Professional profile not found" body="Sign in with the account linked to your professional profile." /> : pro.status !== 'approved' ? <Empty title="Application under review" body="Your profile will appear here when the Kaarshud team approves it." /> : !pro.available ? <Empty title="Matching is paused" body="Turn on availability from your professional profile to see nearby jobs." /> : loading ? <ActivityIndicator color={c.blue} style={{ marginTop: 24 }} /> : jobs.length ? jobs.map(job => <View key={job.id} style={s.job}><View style={s.row}><Text style={s.category}>{job.categoryName}</Text><Text style={s.status}>{job.status}</Text></View><Text style={s.jobTitle}>{job.title}</Text><Text style={s.copy}>{job.approximateLocation} - {job.postcode}</Text><Text style={s.copy} numberOfLines={3}>{job.description}</Text><Pressable style={s.button} onPress={() => setSelected(job)}><Text style={s.buttonText}>Send a quote  {'>'}</Text></Pressable></View>) : <Empty title="No matching jobs right now" body="New projects will appear here when customers post work in your category." />}
    {selected ? <View style={s.form}><Text style={s.formTitle}>Quote: {selected.title}</Text><Text style={s.label}>Price (EUR)</Text><TextInput value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="250" placeholderTextColor={c.muted} style={s.input} /><Text style={s.label}>Estimated duration</Text><TextInput value={duration} onChangeText={setDuration} placeholder="2-3 days" placeholderTextColor={c.muted} style={s.input} /><Text style={s.label}>Message to the customer</Text><TextInput value={message} onChangeText={setMessage} multiline placeholder="Explain your approach and what is included." placeholderTextColor={c.muted} style={[s.input, s.multiline]} /><Pressable style={[s.button, busy && { opacity: .6 }]} onPress={sendQuote} disabled={busy}>{busy ? <ActivityIndicator color="#071018" /> : <Text style={s.buttonText}>Send quote</Text>}</Pressable><Pressable style={s.cancel} onPress={() => setSelected(null)}><Text style={s.copy}>Cancel</Text></Pressable></View> : null}
  </ScrollView>;
}
function Empty({ title, body }: { title: string; body: string }) { return <View style={s.empty}><Text style={s.jobTitle}>{title}</Text><Text style={s.copy}>{body}</Text></View>; }
const s = StyleSheet.create({ page: { padding: 20, paddingBottom: 36 }, kicker: { color: c.blue, fontSize: 10, fontWeight: '800', letterSpacing: 1.1, marginBottom: 9 }, heading: { color: c.text, fontSize: 29, fontWeight: '800', letterSpacing: -0.8, marginBottom: 18 }, job: { backgroundColor: c.card, borderColor: c.line, borderWidth: 1, borderRadius: 18, padding: 16, marginBottom: 10 }, row: { flexDirection: 'row', justifyContent: 'space-between' }, category: { color: c.blue, fontSize: 10, fontWeight: '800' }, status: { color: c.green, fontSize: 10, textTransform: 'capitalize' }, jobTitle: { color: c.text, fontSize: 16, fontWeight: '800', marginTop: 8 }, copy: { color: c.muted, fontSize: 12, lineHeight: 18, marginTop: 6 }, button: { minHeight: 46, borderRadius: 12, backgroundColor: '#F8F9FA', alignItems: 'center', justifyContent: 'center', marginTop: 14 }, buttonText: { color: '#0D0E12', fontSize: 13, fontWeight: '800' }, empty: { backgroundColor: c.card, borderColor: c.line, borderWidth: 1, borderRadius: 18, padding: 17, marginTop: 12 }, form: { backgroundColor: c.card, borderColor: c.line, borderWidth: 1, borderRadius: 19, padding: 16, marginTop: 12 }, formTitle: { color: c.text, fontSize: 16, fontWeight: '800' }, label: { color: c.text, fontSize: 12, fontWeight: '700', marginTop: 13, marginBottom: 7 }, input: { minHeight: 48, backgroundColor: '#14161B', borderWidth: 1, borderColor: c.line, borderRadius: 12, paddingHorizontal: 13, color: c.text }, multiline: { height: 90, textAlignVertical: 'top', paddingTop: 13 }, cancel: { padding: 12, alignItems: 'center' } });
