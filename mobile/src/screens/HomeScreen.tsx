import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { MainTabParamList, RootStackParamList } from '../navigation/RootNavigator';
import {
  getGovernmentIRCACenters,
  getPrivateIRCACenters,
  getGovernmentHospitals,
  getPrivateHospitals,
  getAllPsychiatrists,
  getDistrictNames,
} from '../services/supabaseService';
import InteractiveMap from '../components/InteractiveMap';
import {
  IRCACenter,
  Hospital,
  Psychiatrist,
} from '../services/supabaseService';

type Nav = BottomTabNavigationProp<MainTabParamList, 'Home'>;
type StackNav = NativeStackNavigationProp<RootStackParamList>;

// Unified facility interface for mobile that works with all data types
interface Facility {
  id: string;
  name?: string;
  hospital?: string;
  city?: string;
  district?: string;
  address?: string;
  details?: string;
  affiliation?: string;
  beds?: number;
  type: 'irca' | 'hospital' | 'psychiatrist';
  category?: 'government' | 'private';
  // Additional fields from different types
  center_id?: string;
  phone?: string;
  lat?: number;
  lng?: number;
  coordinates?: { lat: number; lng: number };
  services?: string[];
  established?: number;
  verified?: boolean;
  description?: string;
  village?: string;
  specialty?: string;
}

// Get screen dimensions for responsive design
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const stackNavigation = useNavigation<StackNav>();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('name');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6); // Start with 6 items

  const [govIRCAs, setGovIRCAs] = useState<IRCACenter[]>([]);
  const [privIRCAs, setPrivIRCAs] = useState<IRCACenter[]>([]);
  const [govHospitals, setGovHospitals] = useState<Hospital[]>([]);
  const [privHospitals, setPrivHospitals] = useState<Hospital[]>([]);
  const [psychiatrists, setPsychiatrists] = useState<Psychiatrist[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);

  // Load data with progressive loading
  const loadData = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      // Load basic data first
      const [govI, privI, govH, privH, psych, dists] = await Promise.all([
        getGovernmentIRCACenters(),
        getPrivateIRCACenters(),
        getGovernmentHospitals(),
        getPrivateHospitals(),
        getAllPsychiatrists(),
        getDistrictNames(),
      ]);

      setGovIRCAs(govI);
      setPrivIRCAs(privI);
      setGovHospitals(govH);
      setPrivHospitals(privH);
      setPsychiatrists(psych);
      setDistricts(dists);

      console.log('Data loaded successfully');
      if (refresh) {
        setVisibleCount(6);
      }
    } catch (e) {
      console.error('Error fetching data from Supabase:', e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Pull to refresh
  const handleRefresh = () => {
    loadData(true);
  };

  // Load more facilities
  const loadMore = () => {
    if (!isLoadingMore && visibleCount < filtered.length) {
      setIsLoadingMore(true);
      setTimeout(() => {
        setVisibleCount(prev => Math.min(prev + 6, filtered.length));
        setIsLoadingMore(false);
      }, 500); // Simulate loading delay
    }
  };

  const allFacilities = useMemo(() => [
    ...govIRCAs.map(c => ({
      ...c,
      type: 'irca' as const,
      category: 'government' as const,
      // Ensure all required fields exist
      name: c.name,
      district: c.district,
      address: c.address,
      beds: c.beds
    })),
    ...privIRCAs.map(c => ({
      ...c,
      type: 'irca' as const,
      category: 'private' as const,
      // Ensure all required fields exist
      name: c.name,
      district: c.district,
      address: c.address,
      beds: c.beds
    })),
    ...govHospitals.map(h => ({
      ...h,
      type: 'hospital' as const,
      category: 'government' as const,
      // Map hospital fields to facility fields
      name: h.hospital,
      district: h.city, // Use city as district for hospitals
      address: h.details,
      beds: 0 // Hospitals don't have bed counts in current schema
    })),
    ...privHospitals.map(h => ({
      ...h,
      type: 'hospital' as const,
      category: 'private' as const,
      // Map hospital fields to facility fields
      name: h.hospital,
      district: h.city, // Use city as district for hospitals
      address: h.details,
      beds: 0 // Hospitals don't have bed counts in current schema
    })),
    ...psychiatrists.map(p => ({
      ...p,
      type: 'psychiatrist' as const,
      category: undefined,
      // Map psychiatrist fields to facility fields
      name: p.name,
      district: p.city, // Use city as district for psychiatrists
      address: p.affiliation,
      beds: 0 // Psychiatrists don't have bed counts
    })),
  ], [govIRCAs, privIRCAs, govHospitals, privHospitals, psychiatrists]);

  const filtered = useMemo(() => {
    let f = allFacilities;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      f = f.filter(fac => {
        const name = fac.name || '';
        const district = fac.district || '';
        const address = fac.address || '';
        return name.toLowerCase().includes(q) || district.toLowerCase().includes(q) || address.toLowerCase().includes(q);
      });
    }
    if (selectedDistrict !== 'all') {
      f = f.filter(fac => fac.district === selectedDistrict);
    }
    // Sort
    f.sort((a, b) => {
      const aName = a.name || '';
      const bName = b.name || '';
      switch (sortBy) {
        case 'name':
          return aName.localeCompare(bName);
        case 'district':
          const aDist = a.district || '';
          const bDist = b.district || '';
          return aDist.localeCompare(bDist);
        case 'beds':
          return (b.beds || 0) - (a.beds || 0);
        default:
          return 0;
      }
    });
    return f;
  }, [searchTerm, selectedDistrict, sortBy, allFacilities]);

  const stats = useMemo(() => ({
    centers: allFacilities.length,
    beds: allFacilities.reduce((sum, f) => sum + (f.beds || 0), 0),
    districts: districts.length,
  }), [allFacilities, districts]);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#003366" />
        <Text style={styles.loadingText}>Loading facilities...</Text>
      </View>
    );
  }

  const districtOptions = [{ label: 'All Districts', value: 'all' }, ...districts.map(d => ({ label: d, value: d }))];
  const sortOptions = [
    { label: 'Name', value: 'name' },
    { label: 'District', value: 'district' },
    { label: 'Bed Capacity', value: 'beds' },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={['#003366']}
            tintColor="#003366"
          />
        }
      >
        {/* Hero with Video Banner */}
        <View style={styles.heroContainer}>
          <View style={styles.heroOverlay}>
            <View style={styles.heroContent}>
              <Text style={styles.heroTitle}>Rebuilding Lives,</Text>
              <Text style={[styles.heroTitle, styles.heroAccent]}>One Step at a Time</Text>
              <Text style={styles.heroSubtitle}>
                Karnataka's official network of rehabilitation centers
              </Text>
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{stats.centers}</Text>
                  <Text style={styles.statLabel}>Facilities</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{stats.beds.toLocaleString()}</Text>
                  <Text style={styles.statLabel}>Beds</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{stats.districts}</Text>
                  <Text style={styles.statLabel}>Districts</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Interactive Map Section */}
        <View style={styles.mapSection}>
          <Text style={styles.sectionTitle}>Facility Map</Text>
          <InteractiveMap
            facilities={filtered.slice(0, 50)} // Show first 50 facilities on map
            onFacilityPress={(facility) => {
              // Navigate to facility details based on type
              stackNavigation.navigate('FacilityDetail', {
                facilityId: facility.id,
                facilityType: facility.type,
                facilityName: facility.name,
              });
            }}
          />
        </View>

        {/* Search/Filters */}
        <View style={styles.filtersCard}>
          <Text style={styles.filtersTitle}>Find Your Center</Text>
          <TextInput
            placeholder="Search by name, district, or location..."
            value={searchTerm}
            onChangeText={setSearchTerm}
            style={styles.searchInput}
            placeholderTextColor="#6C757D"
          />
          <View style={styles.pickerRow}>
            <OptionPicker
              label="District"
              value={selectedDistrict}
              options={districtOptions}
              onChange={setSelectedDistrict}
            />
            <OptionPicker
              label="Sort"
              value={sortBy}
              options={sortOptions}
              onChange={setSortBy}
            />
          </View>
          <Text style={styles.resultCount}>
            Showing {Math.min(visibleCount, filtered.length)} of {filtered.length} facilities
          </Text>
        </View>

        {/* Facility List */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Healthcare Facilities</Text>
        </View>

        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No centers found</Text>
            <Text style={styles.emptySubtitle}>Try adjusting your search.</Text>
          </View>
        ) : (
          <>
            <FlatList
              data={filtered.slice(0, visibleCount)}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <FacilityCard facility={item} navigation={stackNavigation} />}
              scrollEnabled={false}
              ListFooterComponent={
                visibleCount < filtered.length ? (
                  <View style={styles.loadMoreContainer}>
                    {isLoadingMore ? (
                      <ActivityIndicator size="small" color="#003366" />
                    ) : (
                      <Pressable style={styles.loadMoreButton} onPress={loadMore}>
                        <Text style={styles.loadMoreButtonText}>Load More</Text>
                      </Pressable>
                    )}
                  </View>
                ) : null
              }
            />
          </>
        )}

        {/* Quick Nav Buttons */}
        <View style={styles.quickNav}>
          <Pressable style={styles.quickButton} onPress={() => navigation.navigate('Events')}>
            <Text style={styles.quickButtonText}>Events</Text>
          </Pressable>
          <Pressable style={styles.quickButton} onPress={() => stackNavigation.navigate('FAQ')}>
            <Text style={styles.quickButtonText}>FAQ</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

// Simple OptionPicker (same as EventsScreen)
type Option = { label: string; value: string };
function OptionPicker({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Option[];
  onChange: (nextValue: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find(o => o.value === value)?.label ?? label;
  return (
    <>
      <Pressable style={styles.pickerTrigger} onPress={() => setOpen(true)}>
        <Text style={styles.pickerText} numberOfLines={1}>{selected}</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setOpen(false)} />
        <View style={styles.modalSheet}>
          <Text style={styles.modalTitle}>{label}</Text>
          <FlatList
            data={options}
            keyExtractor={item => item.value}
            renderItem={({ item }) => {
              const active = item.value === value;
              return (
                <Pressable
                  style={[styles.optionRow, active && styles.optionRowActive]}
                  onPress={() => {
                    onChange(item.value);
                    setOpen(false);
                  }}
                >
                  <Text style={[styles.optionText, active && styles.optionTextActive]}>{item.label}</Text>
                </Pressable>
              );
            }}
          />
          <Pressable style={styles.modalClose} onPress={() => setOpen(false)}>
            <Text style={styles.modalCloseText}>Close</Text>
          </Pressable>
        </View>
      </Modal>
    </>
  );
}

// Enhanced Facility Card matching web design
function FacilityCard({ facility, navigation }: { facility: Facility; navigation: StackNav }) {

  const getTypeIcon = () => {
    switch (facility.type) {
      case 'irca': return '🏢';
      case 'hospital': return '🏥';
      case 'psychiatrist': return '👤';
      default: return '📍';
    }
  };

  const getTypeColor = () => {
    switch (facility.type) {
      case 'irca': return '#003366';
      case 'hospital': return '#2E8540';
      case 'psychiatrist': return '#6C757D';
      default: return '#6C757D';
    }
  };

  const getCategoryColor = () => {
    if (facility.category === 'government') return '#6C757D';
    if (facility.category === 'private') return '#6F42C1';
    return '#E9ECEF';
  };

  const handlePress = () => {
    // Navigate to facility details
    navigation.navigate('FacilityDetail', {
      facilityId: facility.id,
      facilityType: facility.type,
      facilityName: facility.name || 'Unknown Facility',
    });
  };

  return (
    <Pressable style={styles.card} onPress={handlePress}>
      {/* Card Header */}
      <View style={styles.cardHeader}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={styles.cardTitle}>{facility.name}</Text>
            <Text style={styles.cardDistrict}>{facility.district}</Text>
          </View>
          <View style={[styles.typeBadge, { backgroundColor: getTypeColor() }]}>
            <Text style={styles.typeBadgeText}>{facility.type.toUpperCase()}</Text>
          </View>
        </View>

        {facility.category && (
          <View style={{ marginTop: 8 }}>
            <View style={{
              alignSelf: 'flex-start',
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: getCategoryColor() + '20',
              borderWidth: 1,
              borderColor: getCategoryColor()
            }}>
              <Text style={{
                fontSize: 11,
                fontWeight: '700',
                color: getCategoryColor(),
                letterSpacing: 0.5,
                textTransform: 'uppercase'
              }}>
                {facility.category}
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Card Body */}
      <Text style={styles.cardDesc} numberOfLines={3}>
        {facility.address || 'No description available'}
      </Text>

      {/* Card Meta */}
      <View style={styles.cardMeta}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={styles.cardMetaText}>Beds: {facility.beds || 'N/A'}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ fontSize: 12, color: '#FFC72C', marginRight: 4 }}>⭐</Text>
          <Text style={styles.cardMetaText}>4.8/5</Text>
        </View>
      </View>

      {/* Card Footer */}
      <Pressable style={styles.cardButton} onPress={handlePress}>
        <Text style={styles.cardButtonText}>View Details →</Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  scrollContent: { padding: 16, paddingBottom: 32, gap: 20 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 16, color: '#495057', fontWeight: '600' },

  // Enhanced Hero Section matching web design
  heroContainer: {
    height: screenHeight * 0.5, // Reduced height for cleaner mobile look
    position: 'relative',
    backgroundColor: '#003366',
    borderRadius: 0,
    overflow: 'hidden',
    marginBottom: 20
  },
  heroVideo: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  heroOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 20
  },
  heroContent: { alignItems: 'center', maxWidth: '100%' },
  heroTitle: {
    fontSize: 28, // Slightly smaller for mobile
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 36,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4
  },
  heroAccent: {
    color: '#FFC72C',
    textShadowColor: 'rgba(255, 199, 44, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 8,
    opacity: 0.9,
    lineHeight: 20,
    paddingHorizontal: 20
  },

  // Enhanced Stats Cards
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    width: '100%',
    paddingHorizontal: 20
  },
  statBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    minWidth: 70
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2
  },
  statLabel: {
    fontSize: 10,
    color: '#FFFFFF',
    opacity: 0.9,
    fontWeight: '600',
    marginTop: 2
  },

  // Enhanced Filters Card
  filtersCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E9ECEF',
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5
  },
  filtersTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#003366',
    marginBottom: 4
  },
  searchInput: {
    borderWidth: 2,
    borderColor: '#DEE2E6',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    color: '#212529',
    fontWeight: '500',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },
  pickerRow: { flexDirection: 'row', gap: 12 },
  pickerTrigger: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#DEE2E6',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },
  pickerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529'
  },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalSheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: '70%',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 10
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#003366',
    marginBottom: 8
  },
  optionRow: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F5'
  },
  optionRowActive: {
    backgroundColor: '#F1F3F5'
  },
  optionText: {
    fontSize: 16,
    color: '#212529',
    fontWeight: '600'
  },
  optionTextActive: {
    color: '#003366',
    fontWeight: '700'
  },
  modalClose: {
    alignSelf: 'flex-end',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: '#003366',
    marginTop: 8
  },
  modalCloseText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16
  },
  resultCount: {
    fontSize: 14,
    color: '#495057',
    fontWeight: '600',
    marginTop: 8
  },

  // Enhanced Section Header
  sectionHeader: {
    gap: 8,
    alignItems: 'center',
    marginBottom: 16
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#003366',
    textAlign: 'center'
  },

  // Map Section
  mapSection: {
    marginBottom: 20,
  },

  // Enhanced Empty State
  empty: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E9ECEF',
    gap: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#212529',
    textAlign: 'center'
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6C757D',
    textAlign: 'center'
  },

  // Enhanced Facility Cards
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E9ECEF',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    marginBottom: 12
  },
  cardHeader: {
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F5',
    paddingBottom: 12
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#003366',
    lineHeight: 24
  },
  cardDistrict: {
    fontSize: 14,
    color: '#6C757D',
    fontWeight: '500'
  },
  typeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5
  },
  cardDesc: {
    fontSize: 14,
    color: '#495057',
    lineHeight: 20,
    fontWeight: '400'
  },
  cardMeta: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  cardMetaText: {
    fontSize: 13,
    color: '#495057',
    fontWeight: '700'
  },
  cardButton: {
    backgroundColor: '#003366',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    marginTop: 8
  },
  cardButtonText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: 0.5
  },

  // Load More Components
  loadMoreContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    marginTop: 10,
  },
  loadMoreButton: {
    backgroundColor: '#003366',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  loadMoreButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  quickNav: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16
  },
  quickButton: {
    flex: 1,
    backgroundColor: '#003366',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4
  },
  quickButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
    letterSpacing: 0.5
  },
});
