import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { Search } from 'lucide-react-native';
import { db } from '../services/firebase';

type Professional = {
  id: string;
  fullName?: string;
  categoryName?: string;
  serviceArea?: string;
  bio?: string;
  averageRating?: number;
  reviewCount?: number;
  level?: number;
  status?: string;
  available?: boolean;
};

export function ExploreScreen({ onPostJob }: { onPostJob: () => void }) {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    void getDocs(query(collection(db, 'professionals'), where('status', '==', 'approved'), limit(50)))
      .then((snapshot) => setProfessionals(snapshot.docs.map((item) => ({ id: item.id, ...item.data() } as Professional))))
      .catch(() => setProfessionals([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return professionals;
    return professionals.filter((item) =>
      `${item.fullName || ''} ${item.categoryName || ''} ${item.serviceArea || ''} ${(item as Professional & { skills?: string[] }).skills?.join(' ') || ''}`
        .toLowerCase()
        .includes(term)
    );
  }, [professionals, search]);

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.heading}>Explore Professionals</Text>
          <Text style={styles.copy}>Verified tradespeople sorted by ratings and level</Text>
        </View>
        <Pressable style={styles.postButton} onPress={onPostJob}>
          <Text style={styles.postButtonText}>Post Job</Text>
        </Pressable>
      </View>

      <View style={styles.searchWrap}>
        <Search size={16} color="#9CA3AF" style={styles.searchIcon} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search by name, skill, or trade..."
          placeholderTextColor="#9CA3AF"
          style={styles.search}
        />
      </View>

      {loading ? (
        <ActivityIndicator color="#2684FF" style={{ marginTop: 32 }} />
      ) : filtered.length ? (
        filtered.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.avatar}><Text style={styles.avatarText}>{(item.fullName || 'K').slice(0, 1).toUpperCase()}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.fullName || 'Professional'}</Text>
                <Text style={styles.meta}>{item.categoryName || 'Home service'} · {item.serviceArea || 'France'}</Text>
              </View>
              {item.available !== false && <View style={styles.available}><Text style={styles.availableText}>Available</Text></View>}
            </View>
            {!!item.bio && <Text style={styles.bio} numberOfLines={3}>{item.bio}</Text>}
            <View style={styles.stats}>
              <Text style={styles.stat}>★ {(item.averageRating || 0).toFixed(1)}</Text>
              <Text style={styles.stat}>{item.reviewCount || 0} reviews</Text>
              <Text style={styles.stat}>Level {item.level || 0}</Text>
            </View>
          </View>
        ))
      ) : (
        <View style={styles.empty}>
          <Text style={styles.name}>{search ? 'No matching professionals' : 'No approved professionals yet'}</Text>
          <Text style={styles.meta}>{search ? 'Try another name, trade, or town.' : 'Approved professionals will appear here.'}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 14, paddingBottom: 36 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 },
  heading: { color: '#F8F9FA', fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  copy: { color: '#9CA3AF', fontSize: 11, marginTop: 4 },
  postButton: { backgroundColor: '#F8F9FA', minHeight: 40, borderRadius: 12, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  postButtonText: { color: '#0D0E12', fontSize: 12, fontWeight: '800' },
  searchWrap: { position: 'relative', marginBottom: 14 },
  searchIcon: { position: 'absolute', left: 14, top: 15, zIndex: 2 },
  search: { height: 46, borderWidth: 1, borderColor: '#262932', borderRadius: 12, backgroundColor: '#181A20', color: '#F8F9FA', paddingLeft: 40, paddingRight: 14, fontSize: 13 },
  card: { backgroundColor: '#181A20', borderWidth: 1, borderColor: '#262932', borderRadius: 18, padding: 14, marginBottom: 10 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#21242C', borderWidth: 1, borderColor: '#262932', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#2684FF', fontSize: 16, fontWeight: '900' },
  name: { color: '#F8F9FA', fontSize: 14, fontWeight: '800' },
  meta: { color: '#9CA3AF', fontSize: 11, marginTop: 4, lineHeight: 16 },
  available: { backgroundColor: 'rgba(34,197,94,0.12)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 5 },
  availableText: { color: '#22C55E', fontSize: 9, fontWeight: '800' },
  bio: { color: '#9CA3AF', fontSize: 12, lineHeight: 18, marginTop: 12 },
  stats: { flexDirection: 'row', gap: 14, borderTopWidth: 1, borderTopColor: '#262932', marginTop: 12, paddingTop: 10 },
  stat: { color: '#2684FF', fontSize: 10, fontWeight: '700' },
  empty: { backgroundColor: '#181A20', borderWidth: 1, borderColor: '#262932', borderRadius: 18, padding: 18, marginTop: 12 },
});
