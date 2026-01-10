/**
 * ============================================================================
 * IRCA Dropdown Screen - IRCA Platform Mobile
 * ============================================================================
 * IRCA Centers with district-wise dropdown navigation
 * ============================================================================
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Dimensions,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

// Simple icon components
const Icons = {
  Building: () => <Text style={{ fontSize: 20 }}>🏢</Text>,
  ChevronDown: () => <Text style={{ fontSize: 16 }}>▼</Text>,
  ChevronUp: () => <Text style={{ fontSize: 16 }}>▲</Text>,
  MapPin: () => <Text style={{ fontSize: 16 }}>📍</Text>,
  Phone: () => <Text style={{ fontSize: 16 }}>📱</Text>,
  Clock: () => <Text style={{ fontSize: 16 }}>🕐</Text>,
  Search: () => <Text style={{ fontSize: 16 }}>🔍</Text>,
  Emergency: () => <Text style={{ fontSize: 20 }}>🚨</Text>,
};

// Mock data for Karnataka districts and IRCA centers (similar to web version)
interface Center {
  name: string;
  phone: string;
  address: string;
  timing: string;
  id: string;
}

interface Taluka {
  name: string;
  centers: string[];
}

interface District {
  name: string;
  talukas: Taluka[];
}

const karnatakaData: District[] = [
  {
    name: 'Bengaluru Urban',
    talukas: [
      {
        name: 'Bengaluru North',
        centers: [
          'Nimhans',
          'St. Johns Medical College',
          'Victoria Hospital'
        ]
      },
      {
        name: 'Bengaluru South',
        centers: [
          'Bowring and Lady Curzon Hospital',
          'M.S. Ramaiah Hospital'
        ]
      }
    ]
  },
  {
    name: 'Mysuru',
    talukas: [
      {
        name: 'Mysuru North',
        centers: [
          'Mysore Medical College',
          'JSS Hospital'
        ]
      },
      {
        name: 'Mysuru South',
        centers: [
          'Krishna Rajendra Hospital'
        ]
      }
    ]
  },
  {
    name: 'Hubballi-Dharwad',
    talukas: [
      {
        name: 'Hubballi',
        centers: [
          'KIMS Hospital',
          'SDM College of Medical Sciences'
        ]
      },
      {
        name: 'Dharwad',
        centers: [
          'KLE Hospital',
          'JGMM Hospital'
        ]
      }
    ]
  },
  {
    name: 'Mangaluru',
    talukas: [
      {
        name: 'Mangaluru North',
        centers: [
          'KMC Hospital',
          'Father Muller Hospital'
        ]
      },
      {
        name: 'Mangaluru South',
        centers: [
          'Wenlock District Hospital'
        ]
      }
    ]
  },
  {
    name: 'Belagavi',
    talukas: [
      {
        name: 'Belagavi North',
        centers: [
          'KLE Hospital',
          'JGMM Hospital'
        ]
      },
      {
        name: 'Belagavi South',
        centers: [
          'District Hospital'
        ]
      }
    ]
  },
  {
    name: 'Ballari',
    talukas: [
      {
        name: 'Ballari',
        centers: [
          'Vijayanagar Institute of Medical Sciences'
        ]
      }
    ]
  },
  {
    name: 'Kalaburagi',
    talukas: [
      {
        name: 'Kalaburagi',
        centers: [
          'Gulbarga Institute of Medical Sciences'
        ]
      }
    ]
  },
  {
    name: 'Davanagere',
    talukas: [
      {
        name: 'Davanagere',
        centers: [
          'SS Institute of Medical Sciences'
        ]
      }
    ]
  },
  {
    name: 'Shivamogga',
    talukas: [
      {
        name: 'Shivamogga',
        centers: [
          'McGann Hospital'
        ]
      }
    ]
  },
  {
    name: 'Tumakuru',
    talukas: [
      {
        name: 'Tumakuru',
        centers: [
          'Sri Siddhartha Medical College'
        ]
      }
    ]
  }
];

// Center details mapping
const centerDetails: { [key: string]: Center } = {
  'Nimhans': {
    name: 'Nimhans',
    phone: '+91-80-26995001',
    address: 'Hosur Road, Bengaluru',
    timing: '24/7',
    id: 'nimhans-001'
  },
  'St. Johns Medical College': {
    name: 'St. Johns Medical College',
    phone: '+91-80-22065000',
    address: 'Sarjapur Road, Bengaluru',
    timing: '24/7',
    id: 'stjohns-001'
  },
  'Victoria Hospital': {
    name: 'Victoria Hospital',
    phone: '+91-80-26701234',
    address: 'KR Road, Bengaluru',
    timing: '24/7',
    id: 'victoria-001'
  },
  'Bowring and Lady Curzon Hospital': {
    name: 'Bowring and Lady Curzon Hospital',
    phone: '+91-80-28512345',
    address: 'Shivajinagar, Bengaluru',
    timing: '24/7',
    id: 'bowring-001'
  },
  'M.S. Ramaiah Hospital': {
    name: 'M.S. Ramaiah Hospital',
    phone: '+91-80-23456789',
    address: 'MSR Nagar, Bengaluru',
    timing: '24/7',
    id: 'msram-001'
  },
  'Mysore Medical College': {
    name: 'Mysore Medical College',
    phone: '+91-821-2510001',
    address: 'KRS Road, Mysuru',
    timing: '24/7',
    id: 'mmc-001'
  },
  'JSS Hospital': {
    name: 'JSS Hospital',
    phone: '+91-821-2740200',
    address: 'S Shivarathreeshwara Nagara, Mysuru',
    timing: '24/7',
    id: 'jss-001'
  },
  'Krishna Rajendra Hospital': {
    name: 'Krishna Rajendra Hospital',
    phone: '+91-821-2520001',
    address: 'Mysuru',
    timing: '24/7',
    id: 'krh-001'
  },
  'KIMS Hospital': {
    name: 'KIMS Hospital',
    phone: '+91-836-2779191',
    address: 'Hubballi',
    timing: '24/7',
    id: 'kims-001'
  },
  'SDM College of Medical Sciences': {
    name: 'SDM College of Medical Sciences',
    phone: '+91-836-2478222',
    address: 'Dharwad',
    timing: '24/7',
    id: 'sdm-001'
  },
  'KLE Hospital': {
    name: 'KLE Hospital',
    phone: '+91-831-2472200',
    address: 'Belagavi',
    timing: '24/7',
    id: 'kle-001'
  },
  'JGMM Hospital': {
    name: 'JGMM Hospital',
    phone: '+91-831-2405400',
    address: 'Belagavi',
    timing: '24/7',
    id: 'jgmm-001'
  },
  'District Hospital': {
    name: 'District Hospital',
    phone: '+91-831-2456789',
    address: 'Belagavi',
    timing: '24/7',
    id: 'dh-bel-001'
  },
  'Vijayanagar Institute of Medical Sciences': {
    name: 'Vijayanagar Institute of Medical Sciences',
    phone: '+91-8392-244333',
    address: 'Ballari',
    timing: '24/7',
    id: 'vims-001'
  },
  'Gulbarga Institute of Medical Sciences': {
    name: 'Gulbarga Institute of Medical Sciences',
    phone: '+91-8472-220050',
    address: 'Kalaburagi',
    timing: '24/7',
    id: 'gims-001'
  },
  'SS Institute of Medical Sciences': {
    name: 'SS Institute of Medical Sciences',
    phone: '+91-8192-220000',
    address: 'Davanagere',
    timing: '24/7',
    id: 'ssims-001'
  },
  'McGann Hospital': {
    name: 'McGann Hospital',
    phone: '+91-8194-220000',
    address: 'Shivamogga',
    timing: '24/7',
    id: 'mcgann-001'
  },
  'Sri Siddhartha Medical College': {
    name: 'Sri Siddhartha Medical College',
    phone: '+91-816-220000',
    address: 'Tumakuru',
    timing: '24/7',
    id: 'ssmc-001'
  },
  'KMC Hospital': {
    name: 'KMC Hospital',
    phone: '+91-824-4288200',
    address: 'Mangaluru',
    timing: '24/7',
    id: 'kmc-001'
  },
  'Father Muller Hospital': {
    name: 'Father Muller Hospital',
    phone: '+91-824-2238101',
    address: 'Mangaluru',
    timing: '24/7',
    id: 'fmh-001'
  },
  'Wenlock District Hospital': {
    name: 'Wenlock District Hospital',
    phone: '+91-824-2456789',
    address: 'Mangaluru',
    timing: '24/7',
    id: 'wdh-001'
  }
};

export default function IRCADropdownScreen() {
  const navigation = useNavigation();
  const [expandedDistrict, setExpandedDistrict] = useState<string | null>(null);
  const [expandedTaluka, setExpandedTaluka] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleDistrict = (district: string) => {
    setExpandedDistrict(expandedDistrict === district ? null : district);
    setExpandedTaluka(null); // Reset taluka when district changes
  };

  const toggleTaluka = (taluka: string) => {
    setExpandedTaluka(expandedTaluka === taluka ? null : taluka);
  };

  const handleCall = (phone: string) => {
    Alert.alert(
      'Call IRCA Center',
      `Do you want to call ${phone}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call', onPress: () => console.log(`Calling ${phone}`) },
      ]
    );
  };

  const navigateToCenter = (center: Center) => {
    // Navigate to facility detail screen
    (navigation as any).navigate('FacilityDetail', {
      facilityId: center.id,
      facilityType: 'irca',
      facilityName: center.name
    });
  };

  // Filter data based on search
  const filteredData = karnatakaData.map(district => ({
    ...district,
    talukas: district.talukas.map(taluka => ({
      ...taluka,
      centers: taluka.centers.filter(center =>
        center.toLowerCase().includes(searchQuery.toLowerCase())
      )
    })).filter(taluka => taluka.centers.length > 0)
  })).filter(district => district.talukas.length > 0);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Icons.Building />
        <Text style={styles.headerTitle}>IRCA Centers</Text>
        <Text style={styles.headerSubtitle}>Find rehabilitation centers across Karnataka</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icons.Search />
        <TextInput
          style={styles.searchInput}
          placeholder="Search centers, districts, or talukas..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#6C757D"
        />
      </View>

      {/* District-wise Dropdown */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {filteredData.length === 0 ? (
          <View style={styles.noResults}>
            <Icons.Building />
            <Text style={styles.noResultsText}>No IRCA centers found</Text>
            <Text style={styles.noResultsSubtext}>Try adjusting your search</Text>
          </View>
        ) : (
          filteredData.map((district) => (
            <View key={district.name} style={styles.districtContainer}>
              <TouchableOpacity
                style={styles.districtHeader}
                onPress={() => toggleDistrict(district.name)}
              >
                <View style={styles.districtInfo}>
                  <Icons.MapPin />
                  <Text style={styles.districtName}>{district.name}</Text>
                  <Text style={styles.centerCount}>
                    {district.talukas.reduce((total, taluka) => total + taluka.centers.length, 0)} centers
                  </Text>
                </View>
                {expandedDistrict === district.name ? (
                  <Icons.ChevronUp />
                ) : (
                  <Icons.ChevronDown />
                )}
              </TouchableOpacity>

              {expandedDistrict === district.name && (
                <View style={styles.talukasList}>
                  {district.talukas.map((taluka) => (
                    <View key={taluka.name} style={styles.talukaContainer}>
                      <TouchableOpacity
                        style={styles.talukaHeader}
                        onPress={() => toggleTaluka(taluka.name)}
                      >
                        <View style={styles.talukaInfo}>
                          <Text style={styles.talukaName}>{taluka.name}</Text>
                          <Text style={styles.talukaCenterCount}>
                            {taluka.centers.length} centers
                          </Text>
                        </View>
                        {expandedTaluka === taluka.name ? (
                          <Icons.ChevronUp />
                        ) : (
                          <Icons.ChevronDown />
                        )}
                      </TouchableOpacity>

                      {expandedTaluka === taluka.name && (
                        <View style={styles.centersList}>
                          {taluka.centers.map((centerName) => {
                            const center = centerDetails[centerName];
                            if (!center) return null;

                            return (
                              <View key={centerName} style={styles.centerCard}>
                                <View style={styles.centerHeader}>
                                  <Icons.Building />
                                  <Text style={styles.centerName}>{center.name}</Text>
                                </View>
                                <View style={styles.centerDetails}>
                                  <View style={styles.detailRow}>
                                    <Icons.MapPin />
                                    <Text style={styles.detailText}>{center.address}</Text>
                                  </View>
                                  <View style={styles.detailRow}>
                                    <Icons.Phone />
                                    <TouchableOpacity onPress={() => handleCall(center.phone)}>
                                      <Text style={styles.phoneText}>{center.phone}</Text>
                                    </TouchableOpacity>
                                  </View>
                                  <View style={styles.detailRow}>
                                    <Icons.Clock />
                                    <Text style={styles.detailText}>{center.timing}</Text>
                                  </View>
                                </View>
                                <View style={styles.centerActions}>
                                  <TouchableOpacity
                                    style={styles.viewButton}
                                    onPress={() => navigateToCenter(center)}
                                  >
                                    <Text style={styles.viewButtonText}>View Details</Text>
                                  </TouchableOpacity>
                                  <TouchableOpacity
                                    style={styles.callButton}
                                    onPress={() => handleCall(center.phone)}
                                  >
                                    <Icons.Phone />
                                  </TouchableOpacity>
                                </View>
                              </View>
                            );
                          })}
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>

      {/* Additional Services Section */}
      <View style={styles.servicesSection}>
        <Text style={styles.sectionTitle}>Additional Services</Text>
        <Text style={styles.sectionSubtitle}>
          Access more healthcare and mental health services
        </Text>

        <View style={styles.servicesContainer}>
          <TouchableOpacity style={styles.serviceCard} onPress={() => (navigation as any).navigate('Hospitals')}>
            <View style={styles.serviceIcon}>
              <Text style={{ fontSize: 20 }}>🏥</Text>
            </View>
            <View style={styles.serviceInfo}>
              <Text style={styles.serviceTitle}>Hospitals</Text>
              <Text style={styles.serviceDescription}>
                Find nearby hospitals and emergency services
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.serviceCard} onPress={() => (navigation as any).navigate('Psychiatry')}>
            <View style={styles.serviceIcon}>
              <Text style={{ fontSize: 20 }}>🧠</Text>
            </View>
            <View style={styles.serviceInfo}>
              <Text style={styles.serviceTitle}>Psychiatry</Text>
              <Text style={styles.serviceDescription}>
                Access mental health and psychiatric services
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.emergencyContainer}>
        <TouchableOpacity style={styles.emergencyButton} onPress={() => handleCall('112')}>
          <Icons.Emergency />
          <Text style={styles.emergencyButtonText}>Emergency: 112</Text>
        </TouchableOpacity>
      </View>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#003366" />
        </View>
      )}
    </View>
  );
}

const { width: screenWidth } = Dimensions.get('window');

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
  districtContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  districtHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  districtInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  districtName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#003366',
    marginLeft: 8,
    flex: 1,
  },
  centerCount: {
    fontSize: 12,
    color: '#6C757D',
    marginLeft: 8,
  },
  talukasList: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  talukaContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    marginBottom: 8,
  },
  talukaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
  },
  talukaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  talukaName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#003366',
    flex: 1,
  },
  talukaCenterCount: {
    fontSize: 12,
    color: '#6C757D',
    marginLeft: 8,
  },
  centersList: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  centerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#003366',
  },
  centerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  centerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#003366',
    marginLeft: 8,
    flex: 1,
  },
  centerDetails: {
    gap: 4,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 12,
    color: '#6C757D',
    marginLeft: 8,
    flex: 1,
  },
  phoneText: {
    fontSize: 12,
    color: '#003366',
    fontWeight: '600',
    marginLeft: 8,
    textDecorationLine: 'underline',
  },
  centerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewButton: {
    backgroundColor: '#003366',
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    flex: 1,
    marginRight: 8,
  },
  viewButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  callButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#28A745',
    justifyContent: 'center',
    alignItems: 'center',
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
  servicesSection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#003366',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6C757D',
    marginBottom: 16,
  },
  servicesContainer: {
    gap: 12,
  },
  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  serviceIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E6F2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#003366',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: 12,
    color: '#6C757D',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
