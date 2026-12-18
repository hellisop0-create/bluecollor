import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { User } from 'firebase/auth';
import { collection, doc, getDocs, limit, orderBy, query, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { encodeGeohash } from '../../../src/utils/geohash';
import cityData from '../../../src/data/french-locations.json';
const c = { card: '#181A20', line: '#262932', text: '#F8F9FA', muted: '#9CA3AF', blue: '#2684FF', green: '#22C55E' };
type Feature = { geometry: { coordinates: [number, number] }; properties: { name: string; country: string; region: string; population?: number } };
type Category = { id: string; name: string };
const cities = (cityData as unknown as { features: Feature[] }).features.filter(f => f.properties.country === 'France').sort((a, b) => (b.properties.population || 0) - (a.properties.population || 0));
export function ProfessionalApplicationScreen({ user, onDone }: { user: User; onDone: () => void }) {
  const [categories, setCategories] = useState<Category[]>([]); const [category, setCategory] = useState<Category | null>(null);
  const [citySearch, setCitySearch] = useState(''); const [city, setCity] = useState<Feature | null>(null);
  const [postcode, setPostcode] = useState(''); const [years, setYears] = useState(''); const [skills, setSkills] = useState(''); const [bio, setBio] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { getDocs(query(collection(db, 'serviceCategories'), orderBy('displayOrder', 'asc'), limit(50))).then(s => setCategories(s.docs.filter(d => d.data().active !== false).map(d => ({ id: d.id, name: String(d.data().name || d.data().label || d.id) })))).catch(() => {}); }, []);
  const matches = useMemo(() => citySearch.trim().length < 2 ? [] : cities.filter(f => f.properties.name.toLocaleLowerCase('fr').includes(citySearch.toLocaleLowerCase('fr'))).slice(0, 6), [citySearch]);
  const submit = async () => {
    if (!user.emailVerified) { Alert.alert('Verify your email', 'Verify your email before applying.'); return; }
    const fullName = user.displayName || user.email?.split('@')[0] || 'Kaarshud member';
    const experienceYears = Number(years);
    if (fullName.trim().length < 2 || !category || !city || postcode.trim().length < 2 || !Number.isFinite(experienceYears) || experienceYears < 0 || experienceYears > 80 || skills.trim().length < 2) {
      Alert.alert('Complete your application', 'Choose a trade and town, and enter your postcode, experience, and skills.'); return;
    }
    setBusy(true);
    try {
      const [lng, lat] = city.geometry.coordinates;
      const skillList = skills.split(',').map(v => v.trim()).filter(Boolean).slice(0, 25);
      const serviceArea = city.properties.name;
      await setDoc(doc(db, 'professionals', user.uid), {
        userId: user.uid, fullName: fullName.slice(0, 100), photoUrl: user.photoURL || '', categoryId: category.id,
        categoryName: category.name, skills: skillList, experienceYears, bio: bio.slice(0, 1500), serviceArea,
        country: 'France', postcode: postcode.trim(), lat, lng, geohash: encodeGeohash(lat, lng),
        serviceAreas: [serviceArea], qualifications: [], certificates: [], insuranceDocUrl: '', profileCompletion: 35,
        status: 'pending', rejectionReason: '', level: 0, completedJobs: 0, satisfiedClients: 0,
        averageRating: 0, reviewCount: 0, available: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
      Alert.alert('Application submitted', 'The Kaarshud team will review your professional profile.'); onDone();
    } catch { Alert.alert('Application not submitted', 'Please check your connection and try again.'); }
    finally { setBusy(false); }
  };
  return <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled"><Text style={s.kicker}>JOIN THE NETWORK</Text><Text style={s.heading}>Work with Kaarshud</Text><Text style={s.copy}>Create a professional profile and get matched with local projects after verification.</Text>
    <Text style={s.label}>Trade category</Text><View style={s.chips}>{categories.slice(0, 15).map(item => <Pressable key={item.id} onPress={() => setCategory(item)} style={[s.chip, category?.id === item.id && s.selected]}><Text style={[s.chipText, category?.id === item.id && { color: c.blue }]}>{item.name}</Text></Pressable>)}</View>
    <Text style={s.label}>Search and select your service town</Text><TextInput value={city ? `${city.properties.name}, ${city.properties.region}` : citySearch} onChangeText={v => { setCity(null); setCitySearch(v); }} placeholder="Search French towns" placeholderTextColor={c.muted} style={s.input} />
    {matches.map((item, index) => <Pressable key={`${item.properties.name}-${index}`} style={s.option} onPress={() => { setCity(item); setCitySearch(item.properties.name); }}><Text style={s.city}>{item.properties.name}</Text><Text style={s.copy}>{item.properties.region}</Text></Pressable>)}
    <Text style={s.label}>Postcode</Text><TextInput value={postcode} onChangeText={setPostcode} placeholder="75001" placeholderTextColor={c.muted} style={s.input} />
    <Text style={s.label}>Years of experience</Text><TextInput value={years} onChangeText={setYears} keyboardType="number-pad" placeholder="5" placeholderTextColor={c.muted} style={s.input} />
    <Text style={s.label}>Skills (comma separated)</Text><TextInput value={skills} onChangeText={setSkills} placeholder="Leak repairs, tap installation" placeholderTextColor={c.muted} style={s.input} />
    <Text style={s.label}>Professional introduction</Text><TextInput value={bio} onChangeText={setBio} multiline placeholder="Tell customers about your experience and service." placeholderTextColor={c.muted} style={[s.input, s.multiline]} />
    <Pressable onPress={submit} disabled={busy} style={[s.button, busy && { opacity: .6 }]}>{busy ? <ActivityIndicator color="#0D0E12" /> : <Text style={s.buttonText}>Submit application</Text>}</Pressable>
  </ScrollView>;
}
const s = StyleSheet.create({ page: { padding: 20, paddingBottom: 36 }, kicker: { color: c.blue, fontSize: 10, fontWeight: '800', letterSpacing: 1.1, marginBottom: 9 }, heading: { color: c.text, fontSize: 29, fontWeight: '800', letterSpacing: -0.8 }, copy: { color: c.muted, fontSize: 12, lineHeight: 18, marginTop: 6 }, label: { color: c.text, fontSize: 12, fontWeight: '700', marginTop: 16, marginBottom: 8 }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, chip: { borderWidth: 1, borderColor: c.line, borderRadius: 18, paddingHorizontal: 11, paddingVertical: 8 }, selected: { borderColor: c.blue, backgroundColor: '#21242C' }, chipText: { color: c.muted, fontSize: 11, fontWeight: '700' }, input: { minHeight: 48, borderWidth: 1, borderColor: c.line, borderRadius: 12, backgroundColor: c.card, paddingHorizontal: 13, color: c.text }, multiline: { height: 100, textAlignVertical: 'top', paddingTop: 12 }, option: { padding: 10, backgroundColor: c.card, borderBottomWidth: 1, borderColor: c.line }, city: { color: c.text, fontSize: 12, fontWeight: '700' }, button: { minHeight: 50, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8F9FA', borderRadius: 12, marginTop: 20 }, buttonText: { color: '#0D0E12', fontWeight: '800' } });
