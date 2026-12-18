import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { User } from 'firebase/auth';
import { addDoc, collection, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';
import { db } from '../services/firebase';
import { approximateCoordinates, encodeGeohash } from '../../../src/utils/geohash';
import cityData from '../../../src/data/french-locations.json';

const bg = '#0D0E12', card = '#181A20', line = '#262932', text = '#F8F9FA', muted = '#9CA3AF', blue = '#2684FF';
type CityFeature = { geometry: { coordinates: [number, number] }; properties: { name: string; country: string; region: string; population?: number } };
const cities = (cityData as unknown as { features: CityFeature[] }).features.filter(c => c.properties.country === 'France').sort((a, b) => (b.properties.population || 0) - (a.properties.population || 0));
type Category = { id: string; name: string };
type JobSummary = { id: string; title: string; status: string; categoryName: string };
type QuoteSummary = { id: string; jobId: string; jobTitle: string; customerId: string; professionalId: string; professionalName: string; professionalPhoto?: string; professionalRating?: number; price: number; estimatedDuration: string; description: string; status: string };

export function PostJobScreen({ user, onSignIn }: { user: User | null; onSignIn: () => void }) {
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [jobs, setJobs] = useState<JobSummary[]>([]);
  const [selectedJob, setSelectedJob] = useState<JobSummary | null>(null);
  const [quotes, setQuotes] = useState<QuoteSummary[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [postcode, setPostcode] = useState('');
  const [citySearch, setCitySearch] = useState('');
  const [city, setCity] = useState<CityFeature | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => { getDocs(query(collection(db, 'serviceCategories'), orderBy('displayOrder', 'asc'), limit(50))).then(s => setCategories(s.docs.filter(d => d.data().active !== false).map(d => ({ id: d.id, name: String(d.data().name || d.data().label || d.id) })))).catch(() => {}); }, []);
  useEffect(() => {
    if (!user?.emailVerified) { setJobs([]); return; }
    getDocs(query(collection(db, 'jobs'), where('customerId', '==', user.uid), orderBy('createdAt', 'desc'), limit(25)))
      .then(snap => setJobs(snap.docs.map(d => ({ id: d.id, title: String(d.data().title || 'Project'), status: String(d.data().status || 'open'), categoryName: String(d.data().categoryName || 'Home service') }))))
      .catch(error => console.warn('Your jobs could not be loaded', error));
  }, [user]);
  useEffect(() => {
    if (!user || !selectedJob) { setQuotes([]); return; }
    getDocs(query(collection(db, 'quotes'), where('jobId', '==', selectedJob.id), where('customerId', '==', user.uid), orderBy('createdAt', 'desc'), limit(25)))
      .then(snap => setQuotes(snap.docs.map(d => ({ id: d.id, ...d.data() } as QuoteSummary))))
      .catch(error => console.warn('Quotes could not be loaded', error));
  }, [user, selectedJob]);
  const acceptQuote = async (quote: QuoteSummary) => {
    if (!user || !selectedJob || !user.emailVerified) return;
    setBusy(true);
    try {
      await updateDoc(doc(db, 'quotes', quote.id), { status: 'accepted', updatedAt: serverTimestamp() });
      await updateDoc(doc(db, 'jobs', selectedJob.id), { status: 'booked', updatedAt: serverTimestamp() });
      const addressSnap = await getDoc(doc(db, 'jobs', selectedJob.id, 'private', 'address'));
      const exactAddress = String(addressSnap.data()?.exactAddress || 'Confirmed via chat').slice(0, 240);
      await addDoc(collection(db, 'bookings'), {
        jobId: selectedJob.id, quoteId: quote.id, customerId: user.uid,
        customerName: (user.displayName || user.email?.split('@')[0] || 'Kaarshud member').padEnd(2, ' '),
        professionalId: quote.professionalId, professionalName: quote.professionalName,
        title: selectedJob.title, categoryName: selectedJob.categoryName, exactAddress,
        appointmentDate: 'To be agreed', agreedPrice: quote.price,
        agreedPriceCents: Math.round(quote.price * 100), currency: 'EUR',
        status: 'confirmed', paymentStatus: 'provider_not_configured', reviewed: false,
        createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
      const participantIds = [user.uid, quote.professionalId].sort();
      const conversationId = participantIds.join('__');
      const conversationRef = doc(db, 'conversations', conversationId);
      const conversationSnap = await getDoc(conversationRef);
      if (!conversationSnap.exists()) await setDoc(conversationRef, {
        participantIds, customerId: user.uid,
        customerName: (user.displayName || user.email?.split('@')[0] || 'Kaarshud member').padEnd(2, ' ').slice(0, 100),
        customerPhoto: user.photoURL || '', professionalId: quote.professionalId,
        professionalName: quote.professionalName || 'Professional', professionalPhoto: quote.professionalPhoto || '',
        jobId: selectedJob.id, lastMessage: 'Conversation started', lastMessageAt: serverTimestamp(),
        unreadBy: { [user.uid]: 0, [quote.professionalId]: 0 }, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
      setJobs(current => current.map(job => job.id === selectedJob.id ? { ...job, status: 'booked' } : job));
      setSelectedJob(null); Alert.alert('Booking confirmed', 'The job is now booked. You can coordinate a time in your bookings.');
    } catch { Alert.alert('Could not confirm booking', 'Please try again in a moment.'); }
    finally { setBusy(false); }
  };
  const removeJob = (job: JobSummary) => Alert.alert('Remove this job?', 'It will be cancelled and removed from active projects.', [
    { text: 'Keep job', style: 'cancel' },
    { text: 'Remove job', style: 'destructive', onPress: async () => {
      try { await updateDoc(doc(db, 'jobs', job.id), { status: 'cancelled', updatedAt: serverTimestamp() }); setJobs(current => current.filter(item => item.id !== job.id)); }
      catch { Alert.alert('Could not remove job', 'Please try again in a moment.'); }
    } },
  ]);
  const cityMatches = useMemo(() => citySearch.trim().length < 2 ? [] : cities.filter(c => c.properties.name.toLocaleLowerCase('fr').includes(citySearch.toLocaleLowerCase('fr'))).slice(0, 6), [citySearch]);
  const submit = async () => {
    if (!user) { onSignIn(); return; }
    if (!user.emailVerified) { setMessage('Verify your email before posting a job.'); return; }
    if (!title.trim() || description.trim().length < 10 || !category || !city || postcode.trim().length < 2 || address.trim().length < 4) { setMessage('Complete all fields and select a city from the list.'); return; }
    setBusy(true); setMessage('');
    try {
      const [lng, lat] = city.geometry.coordinates;
      const approx = approximateCoordinates(lat, lng);
      const ref = await addDoc(collection(db, 'jobs'), {
        customerId: user.uid, customerName: user.displayName || user.email?.split('@')[0] || 'Kaarshud member',
        customerPhoto: user.photoURL || '', title: title.trim(), categoryId: category.id, categoryName: category.name,
        description: description.trim(), requirements: '', photos: [], approximateLocation: city.properties.name,
        country: 'France', postcode: postcode.trim(), lat: approx.lat, lng: approx.lng,
        geohash: encodeGeohash(approx.lat, approx.lng), preferredDate: '', matchingRadiusKm: 3,
        matchedProfessionalIds: [], status: 'open', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'jobs', ref.id, 'private', 'address'), { customerId: user.uid, exactAddress: address.trim(), accessNotes: '', createdAt: serverTimestamp() });
      setJobs(current => [{ id: ref.id, title: title.trim(), status: 'open', categoryName: category.name }, ...current]);
      setTitle(''); setDescription(''); setAddress(''); setPostcode(''); setCity(null); setCategory(null); setOpen(false); setMessage('Your job was posted successfully.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not post your job. Please try again.'); }
    finally { setBusy(false); }
  };
  return <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
    <View style={s.hero}>
      <Text style={s.heroBadge}>TRUSTED LOCAL PROFESSIONALS</Text>
      <Text style={s.heroTitle}>Home projects, handled by the right pros.</Text>
      <Text style={s.heroCopy}>Find trusted professionals, compare quotes, and get your next project moving.</Text>
      <View style={s.heroActions}>
        <Pressable style={s.heroPrimary} onPress={() => user ? setOpen(true) : onSignIn()}>
          <Text style={s.heroPrimaryText}>{user ? 'Post a job' : 'Get started'}</Text>
        </Pressable>
      </View>
    </View>
    <Text style={s.kicker}>YOUR PROJECTS</Text><Text style={s.heading}>Jobs</Text><Text style={s.copy}>Post a project and receive quotes from verified local professionals.</Text>
    {!open ? <><View style={s.empty}><Text style={s.icon}>✦</Text><Text style={s.title}>Ready to get started?</Text><Text style={s.copy}>Tell us what you need and nearby professionals can send you a quote.</Text></View><Pressable onPress={() => user ? setOpen(true) : onSignIn()} style={s.primary}><Text style={s.primaryText}>＋  Post a job</Text></Pressable>
      {jobs.map(job => <View key={job.id} style={s.jobRow}><Pressable onPress={() => setSelectedJob(job)} style={{ flex: 1 }}><Text style={s.title}>{job.title}</Text><Text style={s.copy}>{job.categoryName} - {job.status}</Text><Text style={s.quoteLink}>View quotes and details</Text></Pressable>{['open', 'quoted'].includes(job.status) ? <Pressable onPress={() => removeJob(job)} accessibilityLabel="Remove job" style={s.remove}><Text style={{ color: '#FF7B72', fontSize: 11, fontWeight: '700' }}>Remove</Text></Pressable> : null}</View>)}
      {selectedJob ? <View style={s.quotePanel}><View style={s.quoteHeader}><Text style={s.title}>Quotes for {selectedJob.title}</Text><Pressable onPress={() => setSelectedJob(null)}><Text style={s.quoteLink}>Close</Text></Pressable></View>{quotes.length ? quotes.map(quote => <View key={quote.id} style={s.quoteCard}><Text style={s.title}>{quote.professionalName}</Text><Text style={s.quoteMeta}>€{quote.price.toFixed(2)} - {quote.estimatedDuration} - {quote.status}</Text><Text style={s.copy}>{quote.description}</Text>{selectedJob.status !== 'booked' && quote.status === 'pending' ? <Pressable disabled={busy} onPress={() => void acceptQuote(quote)} style={[s.primary, busy && { opacity: .6 }]}>{busy ? <ActivityIndicator color="#071018" /> : <Text style={s.primaryText}>Accept quote and book</Text>}</Pressable> : null}</View>) : <Text style={s.copy}>No quotes yet. We will show them here when professionals reply.</Text>}</View> : null}
    </> : <View style={s.form}>
      <Text style={s.label}>Project title</Text><TextInput value={title} onChangeText={setTitle} placeholder="e.g. Fix a leaking kitchen tap" placeholderTextColor={muted} style={s.input} />
      <Text style={s.label}>Service category</Text><View style={s.chips}>{categories.slice(0, 10).map(c => <Pressable key={c.id} onPress={() => setCategory(c)} style={[s.chip, category?.id === c.id && s.chipSelected]}><Text style={[s.chipText, category?.id === c.id && { color: blue }]}>{c.name}</Text></Pressable>)}</View>
      <Text style={s.label}>Describe the work</Text><TextInput value={description} onChangeText={setDescription} multiline placeholder="Share the details a professional should know…" placeholderTextColor={muted} style={[s.input, s.multiline]} />
      <Text style={s.label}>Search and select your town</Text><TextInput value={city ? `${city.properties.name}, ${city.properties.region}` : citySearch} onChangeText={v => { setCity(null); setCitySearch(v); }} placeholder="Start typing a French town" placeholderTextColor={muted} style={s.input} />
      {cityMatches.map((item, i) => <Pressable key={`${item.properties.name}-${i}`} onPress={() => { setCity(item); setCitySearch(item.properties.name); }} style={s.suggestion}><Text style={s.cityName}>{item.properties.name}</Text><Text style={s.cityRegion}>{item.properties.region}</Text></Pressable>)}
      <Text style={s.label}>Postcode</Text><TextInput value={postcode} onChangeText={setPostcode} placeholder="75001" placeholderTextColor={muted} style={s.input} />
      <Text style={s.label}>Street address (private)</Text><TextInput value={address} onChangeText={setAddress} placeholder="Only shared after a booking" placeholderTextColor={muted} style={s.input} />
      {!!message && <Text style={s.message}>{message}</Text>}
      <Pressable onPress={submit} disabled={busy} style={[s.primary, busy && { opacity: .65 }]}>{busy ? <ActivityIndicator color="#071018" /> : <Text style={s.primaryText}>Post project  →</Text>}</Pressable>
      <Pressable onPress={() => { setOpen(false); setMessage(''); }} style={s.cancel}><Text style={s.cancelText}>Cancel</Text></Pressable>
    </View>}
    {!!message && !open && <Text style={s.message}>{message}</Text>}
  </ScrollView>;
}
const s = StyleSheet.create({ page: { padding: 14, paddingBottom: 36 }, hero: { backgroundColor: '#10151F', borderColor: line, borderWidth: 1, borderRadius: 24, padding: 18, marginBottom: 22, overflow: 'hidden' }, heroBadge: { alignSelf: 'flex-start', color: '#22C55E', backgroundColor: 'rgba(34,197,94,0.12)', borderRadius: 999, overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 6, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 }, heroTitle: { color: '#FFFFFF', fontSize: 29, lineHeight: 35, fontWeight: '900', letterSpacing: -1, marginTop: 14, maxWidth: 320 }, heroCopy: { color: 'rgba(255,255,255,0.75)', fontSize: 13, lineHeight: 20, marginTop: 8, maxWidth: 330 }, heroActions: { flexDirection: 'row', marginTop: 14 }, heroPrimary: { minHeight: 44, paddingHorizontal: 16, backgroundColor: '#F8F9FA', borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, heroPrimaryText: { color: '#0D0E12', fontSize: 13, fontWeight: '800' }, kicker: { color: '#2684FF', fontWeight: '800', fontSize: 10, letterSpacing: 1.1, marginBottom: 9 }, heading: { color: text, fontSize: 29, fontWeight: '800', letterSpacing: -0.8 }, copy: { color: muted, fontSize: 13, lineHeight: 20, marginTop: 9 }, empty: { backgroundColor: card, borderColor: line, borderWidth: 1, borderRadius: 20, padding: 18, marginTop: 22 }, icon: { color: blue, fontSize: 22, marginBottom: 10 }, title: { color: text, fontSize: 16, fontWeight: '800' }, primary: { minHeight: 50, backgroundColor: '#F8F9FA', borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 15 }, primaryText: { color: '#0D0E12', fontWeight: '800', fontSize: 14 }, form: { marginTop: 20, backgroundColor: card, padding: 16, borderColor: line, borderWidth: 1, borderRadius: 20 }, label: { color: text, fontSize: 12, fontWeight: '700', marginTop: 14, marginBottom: 8 }, input: { minHeight: 48, backgroundColor: '#14161B', borderColor: line, borderWidth: 1, borderRadius: 12, color: text, paddingHorizontal: 13 }, multiline: { height: 110, textAlignVertical: 'top', paddingTop: 13 }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, chip: { borderRadius: 18, borderColor: line, borderWidth: 1, paddingHorizontal: 11, paddingVertical: 8 }, chipSelected: { borderColor: blue, backgroundColor: '#21242C' }, chipText: { color: muted, fontSize: 11, fontWeight: '700' }, suggestion: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, backgroundColor: '#14161B', borderBottomColor: line, borderBottomWidth: 1 }, cityName: { color: text, fontWeight: '700', fontSize: 12 }, cityRegion: { color: muted, fontSize: 11 }, message: { color: '#F5B942', fontSize: 12, marginTop: 13 }, jobRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: card, borderColor: line, borderWidth: 1, borderRadius: 16, padding: 14, marginTop: 10 }, quoteLink: { color: blue, fontSize: 11, fontWeight: '700', marginTop: 7 }, quotePanel: { backgroundColor: '#14161B', borderColor: line, borderWidth: 1, borderRadius: 18, padding: 14, marginTop: 14 }, quoteHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }, quoteCard: { borderTopWidth: 1, borderTopColor: line, paddingTop: 12, marginTop: 8 }, quoteMeta: { color: '#F5B942', fontSize: 12, fontWeight: '700', marginTop: 5 }, remove: { padding: 9, marginLeft: 8 }, cancel: { alignItems: 'center', padding: 13 }, cancelText: { color: muted, fontWeight: '600' } });
