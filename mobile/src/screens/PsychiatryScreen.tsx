/**
 * ============================================================================
 * Psychiatry Screen - IRCA Platform Mobile
 * ============================================================================
 * Directory of psychiatry and mental health services
 * ============================================================================
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  TextInput,
} from 'react-native';

// Simple icon components
const Icons = {
  Brain: () => <Text style={{ fontSize: 20 }}>🧠</Text>,
  Phone: () => <Text style={{ fontSize: 16 }}>📱</Text>,
  MapPin: () => <Text style={{ fontSize: 16 }}>📍</Text>,
  Clock: () => <Text style={{ fontSize: 16 }}>🕐</Text>,
  Search: () => <Text style={{ fontSize: 16 }}>🔍</Text>,
  Heart: () => <Text style={{ fontSize: 16 }}>❤️</Text>,
  Star: () => <Text style={{ fontSize: 16 }}>⭐</Text>,
  Shield: () => <Text style={{ fontSize: 16 }}>🛡️</Text>,
};

interface Psychiatrist {
  id: string;
  name: string;
  qualification: string;
  specialization: string;
  phone: string;
  address: string;
  timing: string;
  experience: string;
  consultationFee: string;
  available: boolean;
  rating: number;
  district: string;
}

const mockPsychiatrists: Psychiatrist[] = [
  {
    id: '1',
    name: 'Dr. Ramesh Kumar',
    qualification: 'MD, DNB (Psychiatry)',
    specialization: 'General Psychiatry',
    phone: '+91-80-23456789',
    address: 'MG Road, Bengaluru',
    timing: 'Mon-Sat: 9AM-6PM',
    experience: '15 years',
    consultationFee: '₹800',
    available: true,
    rating: 4.5,
    district: 'Bengaluru Urban',
  },
  {
    id: '2',
    name: 'Dr. Priya Sharma',
    qualification: 'MD (Psychiatry), DPM',
    specialization: 'Child & Adolescent Psychiatry',
    phone: '+91-80-34567890',
    address: 'Indiranagar, Bengaluru',
    timing: 'Mon-Fri: 10AM-7PM',
    experience: '12 years',
    consultationFee: '₹1000',
    available: true,
    rating: 4.8,
    district: 'Bengaluru Urban',
  },
  {
    id: '3',
    name: 'Dr. Suresh Patil',
    qualification: 'MD, DPM',
    specialization: 'Addiction Psychiatry',
    phone: '+91-821-4567890',
    address: 'KRS Road, Mysuru',
    timing: 'Mon-Sat: 8AM-8PM',
    experience: '20 years',
    consultationFee: '₹600',
    available: false,
    rating: 4.3,
    district: 'Mysuru',
  },
  {
    id: '4',
    name: 'Dr. Anjali Reddy',
    qualification: 'MD (Psychiatry)',
    specialization: 'Women\'s Mental Health',
    phone: '+91-836-5678901',
    address: 'Vidyanagar, Hubballi',
    timing: 'Tue-Sun: 9AM-5PM',
    experience: '10 years',
    consultationFee: '₹700',
    available: true,
    rating: 4.6,
    district: 'Hubballi-Dharwad',
  },
  {
    id: '5',
    name: 'Dr. Mohan Kumar',
    qualification: 'MD, DNB',
    specialization: 'Geriatric Psychiatry',
    phone: '+91-824-6789012',
    address: 'Light House Hill, Mangaluru',
    timing: 'Mon-Sat: 10AM-6PM',
    experience: '18 years',
    consultationFee: '₹900',
    available: true,
    rating: 4.4,
    district: 'Mangaluru',
  },
];

export default function PsychiatryScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>('all');
  const [filteredPsychiatrists, setFilteredPsychiatrists] = useState(mockPsychiatrists);

  const specializations = [
    { id: 'all', name: 'All' },
    { id: 'general', name: 'General Psychiatry' },
    { id: 'child', name: 'Child & Adolescent' },
    { id: 'addiction', name: 'Addiction' },
    { id: 'women', name: 'Women\'s Mental Health' },
    { id: 'geriatric', name: 'Geriatric' },
  ];

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    const filtered = mockPsychiatrists.filter(psychiatrist => {
      const matchesSearch = psychiatrist.name.toLowerCase().includes(query.toLowerCase()) ||
                           psychiatrist.address.toLowerCase().includes(query.toLowerCase()) ||
                           psychiatrist.district.toLowerCase().includes(query.toLowerCase()) ||
                           psychiatrist.specialization.toLowerCase().includes(query.toLowerCase());
      const matchesSpecialization = selectedSpecialization === 'all' || 
                                   psychiatrist.specialization.toLowerCase().includes(selectedSpecialization);
      return matchesSearch && matchesSpecialization;
    });
    setFilteredPsychiatrists(filtered);
  };

  const handleCall = (phone: string) => {
    Alert.alert(
      'Call Psychiatrist',
      `Do you want to call ${phone}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call', onPress: () => console.log(`Calling ${phone}`) },
      ]
    );
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Icons.Star key={i} />);
    }
    if (hasHalfStar) {
      stars.push(<Text key="half">⭐</Text>);
    }
    for (let i = stars.length; i < 5; i++) {
      stars.push(<Text key={i} style={{ color: '#E5E7EB' }}>⭐</Text>);
    }
    return stars;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Icons.Brain />
        <Text style={styles.headerTitle}>Psychiatry Services</Text>
        <Text style={styles.headerSubtitle}>Find mental health professionals</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icons.Search />
        <TextInput
          style={styles.searchInput}
          placeholder="Search psychiatrists, specializations, or locations..."
          value={searchQuery}
          onChangeText={handleSearch}
          placeholderTextColor="#6C757D"
        />
      </View>

      {/* Specialization Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
        {specializations.map((spec) => (
          <TouchableOpacity
            key={spec.id}
            style={[
              styles.filterTab,
              selectedSpecialization === spec.id && styles.filterTabActive,
            ]}
            onPress={() => {
              setSelectedSpecialization(spec.id);
              handleSearch(searchQuery);
            }}
          >
            <Text style={[
              styles.filterTabText,
              selectedSpecialization === spec.id && styles.filterTabTextActive,
            ]}>
              {spec.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Psychiatrists List */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {filteredPsychiatrists.length === 0 ? (
          <View style={styles.noResults}>
            <Icons.Brain />
            <Text style={styles.noResultsText}>No psychiatrists found</Text>
            <Text style={styles.noResultsSubtext}>Try adjusting your search or filters</Text>
          </View>
        ) : (
          filteredPsychiatrists.map((psychiatrist) => (
            <View key={psychiatrist.id} style={styles.psychiatristCard}>
              <View style={styles.psychiatristHeader}>
                <View style={styles.psychiatristInfo}>
                  <Text style={styles.psychiatristName}>{psychiatrist.name}</Text>
                  <Text style={styles.qualification}>{psychiatrist.qualification}</Text>
                  <Text style={styles.specialization}>{psychiatrist.specialization}</Text>
                  <View style={styles.ratingContainer}>
                    {renderStars(psychiatrist.rating)}
                    <Text style={styles.ratingText}>{psychiatrist.rating}</Text>
                  </View>
                </View>
                <View style={styles.availabilityContainer}>
                  <View style={[
                    styles.availabilityBadge,
                    { backgroundColor: psychiatrist.available ? '#28A745' : '#6C757D' }
                  ]}>
                    <Text style={styles.availabilityText}>
                      {psychiatrist.available ? 'Available' : 'Busy'}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.callButton}
                    onPress={() => handleCall(psychiatrist.phone)}
                  >
                    <Icons.Phone />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.psychiatristDetails}>
                <View style={styles.detailRow}>
                  <Icons.MapPin />
                  <Text style={styles.detailText}>{psychiatrist.address}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Icons.Clock />
                  <Text style={styles.detailText}>{psychiatrist.timing}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Icons.Phone />
                  <TouchableOpacity onPress={() => handleCall(psychiatrist.phone)}>
                    <Text style={styles.phoneText}>{psychiatrist.phone}</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.detailRow}>
                  <Icons.Heart />
                  <Text style={styles.detailText}>Experience: {psychiatrist.experience}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.feeText}>Consultation Fee: {psychiatrist.consultationFee}</Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Mental Health Helpline */}
      <View style={styles.helplineContainer}>
        <View style={styles.helplineContent}>
          <Text style={styles.helplineTitle}>🛡️ Mental Health Helpline</Text>
          <Text style={styles.helplineNumber}>1800-599-0019</Text>
          <Text style={styles.helplineSubtitle}>24/7 Confidential Support</Text>
        </View>
        <TouchableOpacity 
          style={styles.helplineButton}
          onPress={() => handleCall('1800-599-0019')}
        >
          <Icons.Phone />
          <Text style={styles.helplineButtonText}>Call Now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: '#003366',
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#B3D9FF',
    textAlign: 'center',
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    margin: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#1F2937',
  },
  filterContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterTabActive: {
    backgroundColor: '#003366',
    borderColor: '#003366',
  },
  filterTabText: {
    fontSize: 14,
    color: '#6C757D',
    fontWeight: '500',
  },
  filterTabTextActive: {
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  noResults: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  noResultsText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6C757D',
    marginTop: 16,
  },
  noResultsSubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
  psychiatristCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  psychiatristHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  psychiatristInfo: {
    flex: 1,
  },
  psychiatristName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#003366',
    marginBottom: 4,
  },
  qualification: {
    fontSize: 12,
    color: '#6C757D',
    marginBottom: 4,
  },
  specialization: {
    fontSize: 14,
    color: '#28A745',
    fontWeight: '500',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    color: '#6C757D',
    marginLeft: 4,
  },
  availabilityContainer: {
    alignItems: 'flex-end',
  },
  availabilityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  availabilityText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  callButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#28A745',
    justifyContent: 'center',
    alignItems: 'center',
  },
  psychiatristDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 14,
    color: '#6C757D',
    marginLeft: 8,
    flex: 1,
  },
  phoneText: {
    fontSize: 14,
    color: '#003366',
    fontWeight: '600',
    marginLeft: 8,
    textDecorationLine: 'underline',
  },
  feeText: {
    fontSize: 14,
    color: '#003366',
    fontWeight: '600',
    marginLeft: 8,
  },
  helplineContainer: {
    backgroundColor: '#E6F2FF',
    padding: 16,
    margin: 20,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  helplineContent: {
    flex: 1,
  },
  helplineTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#003366',
    marginBottom: 4,
  },
  helplineNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#003366',
    marginBottom: 2,
  },
  helplineSubtitle: {
    fontSize: 12,
    color: '#6C757D',
  },
  helplineButton: {
    backgroundColor: '#003366',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  helplineButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 4,
  },
});
