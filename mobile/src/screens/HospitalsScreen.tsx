/**
 * ============================================================================
 * Hospitals Screen - IRCA Platform Mobile
 * ============================================================================
 * Directory of hospitals and emergency medical services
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
  Hospital: () => <Text style={{ fontSize: 20 }}>🏥</Text>,
  Phone: () => <Text style={{ fontSize: 16 }}>📱</Text>,
  MapPin: () => <Text style={{ fontSize: 16 }}>📍</Text>,
  Clock: () => <Text style={{ fontSize: 16 }}>🕐</Text>,
  Search: () => <Text style={{ fontSize: 16 }}>🔍</Text>,
  Emergency: () => <Text style={{ fontSize: 20 }}>🚨</Text>,
};

interface Hospital {
  id: string;
  name: string;
  type: 'government' | 'private' | 'specialty';
  phone: string;
  address: string;
  timing: string;
  emergency: boolean;
  district: string;
}

const mockHospitals: Hospital[] = [
  {
    id: '1',
    name: 'Victoria Hospital',
    type: 'government',
    phone: '+91-80-26701234',
    address: 'KR Road, Bengaluru',
    timing: '24/7',
    emergency: true,
    district: 'Bengaluru Urban',
  },
  {
    id: '2',
    name: 'St. Johns Medical College',
    type: 'private',
    phone: '+91-80-22065000',
    address: 'Sarjapur Road, Bengaluru',
    timing: '24/7',
    emergency: true,
    district: 'Bengaluru Urban',
  },
  {
    id: '3',
    name: 'Mysore Medical College',
    type: 'government',
    phone: '+91-821-2510001',
    address: 'KRS Road, Mysuru',
    timing: '24/7',
    emergency: true,
    district: 'Mysuru',
  },
  {
    id: '4',
    name: 'KIMS Hospital',
    type: 'private',
    phone: '+91-836-2779191',
    address: 'Hubballi',
    timing: '24/7',
    emergency: true,
    district: 'Hubballi-Dharwad',
  },
  {
    id: '5',
    name: 'KMC Hospital',
    type: 'private',
    phone: '+91-824-4288200',
    address: 'Mangaluru',
    timing: '24/7',
    emergency: true,
    district: 'Mangaluru',
  },
];

export default function HospitalsScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'government' | 'private' | 'specialty'>('all');
  const [filteredHospitals, setFilteredHospitals] = useState(mockHospitals);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    const filtered = mockHospitals.filter(hospital => {
      const matchesSearch = hospital.name.toLowerCase().includes(query.toLowerCase()) ||
                           hospital.address.toLowerCase().includes(query.toLowerCase()) ||
                           hospital.district.toLowerCase().includes(query.toLowerCase());
      const matchesType = selectedType === 'all' || hospital.type === selectedType;
      return matchesSearch && matchesType;
    });
    setFilteredHospitals(filtered);
  };

  const handleCall = (phone: string) => {
    Alert.alert(
      'Call Hospital',
      `Do you want to call ${phone}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call', onPress: () => console.log(`Calling ${phone}`) },
      ]
    );
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'government': return '#003366';
      case 'private': return '#28A745';
      case 'specialty': return '#FF6B6B';
      default: return '#6C757D';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'government': return 'Government';
      case 'private': return 'Private';
      case 'specialty': return 'Specialty';
      default: return 'Unknown';
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Icons.Hospital />
        <Text style={styles.headerTitle}>Hospitals</Text>
        <Text style={styles.headerSubtitle}>Find medical facilities near you</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icons.Search />
        <TextInput
          style={styles.searchInput}
          placeholder="Search hospitals, districts, or addresses..."
          value={searchQuery}
          onChangeText={handleSearch}
          placeholderTextColor="#6C757D"
        />
      </View>

      {/* Filter Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
        {(['all', 'government', 'private', 'specialty'] as const).map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.filterTab,
              selectedType === type && styles.filterTabActive,
            ]}
            onPress={() => {
              setSelectedType(type);
              handleSearch(searchQuery);
            }}
          >
            <Text style={[
              styles.filterTabText,
              selectedType === type && styles.filterTabTextActive,
            ]}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Hospitals List */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {filteredHospitals.length === 0 ? (
          <View style={styles.noResults}>
            <Icons.Hospital />
            <Text style={styles.noResultsText}>No hospitals found</Text>
            <Text style={styles.noResultsSubtext}>Try adjusting your search or filters</Text>
          </View>
        ) : (
          filteredHospitals.map((hospital) => (
            <View key={hospital.id} style={styles.hospitalCard}>
              <View style={styles.hospitalHeader}>
                <View style={styles.hospitalInfo}>
                  <Text style={styles.hospitalName}>{hospital.name}</Text>
                  <View style={styles.typeContainer}>
                    <Text style={[styles.typeLabel, { color: getTypeColor(hospital.type) }]}>
                      {getTypeLabel(hospital.type)}
                    </Text>
                    {hospital.emergency && (
                      <View style={styles.emergencyBadge}>
                        <Icons.Emergency />
                        <Text style={styles.emergencyText}>Emergency</Text>
                      </View>
                    )}
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.callButton}
                  onPress={() => handleCall(hospital.phone)}
                >
                  <Icons.Phone />
                </TouchableOpacity>
              </View>

              <View style={styles.hospitalDetails}>
                <View style={styles.detailRow}>
                  <Icons.MapPin />
                  <Text style={styles.detailText}>{hospital.address}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Icons.Clock />
                  <Text style={styles.detailText}>{hospital.timing}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Icons.Phone />
                  <TouchableOpacity onPress={() => handleCall(hospital.phone)}>
                    <Text style={styles.phoneText}>{hospital.phone}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Emergency Call Button */}
      <View style={styles.emergencyContainer}>
        <TouchableOpacity style={styles.emergencyButton} onPress={() => handleCall('112')}>
          <Icons.Emergency />
          <Text style={styles.emergencyButtonText}>Call Emergency: 112</Text>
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
  hospitalCard: {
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
  hospitalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  hospitalInfo: {
    flex: 1,
  },
  hospitalName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#003366',
    marginBottom: 8,
  },
  typeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typeLabel: {
    fontSize: 12,
    fontWeight: '500',
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  emergencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF4757',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  emergencyText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '600',
    marginLeft: 4,
  },
  callButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#28A745',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hospitalDetails: {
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
  emergencyContainer: {
    padding: 20,
    paddingBottom: 30,
  },
  emergencyButton: {
    backgroundColor: '#FF4757',
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF4757',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  emergencyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
});
