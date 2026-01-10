/**
 * ============================================================================
 * Help Line Screen - IRCA Platform Mobile
 * ============================================================================
 * Helpline page with IRCA centers, Hospitals, and Psychiatry options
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
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';

type HelpLineNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Main'>;

// Simple icon components
const Icons = {
  Phone: () => <Text style={{ fontSize: 20 }}>📞</Text>,
  Hospital: () => <Text style={{ fontSize: 20 }}>🏥</Text>,
  Brain: () => <Text style={{ fontSize: 20 }}>🧠</Text>,
  Building: () => <Text style={{ fontSize: 20 }}>🏢</Text>,
  ChevronDown: () => <Text style={{ fontSize: 16 }}>▼</Text>,
  ChevronUp: () => <Text style={{ fontSize: 16 }}>▲</Text>,
  MapPin: () => <Text style={{ fontSize: 16 }}>📍</Text>,
  PhoneCall: () => <Text style={{ fontSize: 16 }}>📱</Text>,
  Clock: () => <Text style={{ fontSize: 16 }}>🕐</Text>,
};

// Mock data for districts and IRCA centers
interface Center {
  name: string;
  phone: string;
  address: string;
  timing: string;
}

interface DistrictsData {
  [key: string]: Center[];
}

const districtsData: DistrictsData = {
  'Bengaluru Urban': [
    { name: 'Nimhans', phone: '+91-80-26995001', address: 'Hosur Road, Bengaluru', timing: '24/7' },
    { name: 'St. Johns Medical College', phone: '+91-80-22065000', address: 'Sarjapur Road, Bengaluru', timing: '24/7' },
    { name: 'Victoria Hospital', phone: '+91-80-26701234', address: 'KR Road, Bengaluru', timing: '24/7' },
  ],
  'Mysuru': [
    { name: 'Mysore Medical College', phone: '+91-821-2510001', address: 'KRS Road, Mysuru', timing: '24/7' },
    { name: 'JSS Hospital', phone: '+91-821-2740200', address: 'S Shivarathreeshwara Nagara, Mysuru', timing: '24/7' },
  ],
  'Hubballi-Dharwad': [
    { name: 'KIMS Hospital', phone: '+91-836-2779191', address: 'Hubballi', timing: '24/7' },
    { name: 'SDM College of Medical Sciences', phone: '+91-836-2478222', address: 'Dharwad', timing: '24/7' },
  ],
  'Mangaluru': [
    { name: 'KMC Hospital', phone: '+91-824-4288200', address: 'Mangaluru', timing: '24/7' },
    { name: 'Father Muller Hospital', phone: '+91-824-2238101', address: 'Mangaluru', timing: '24/7' },
  ],
  'Belagavi': [
    { name: 'KLE Hospital', phone: '+91-831-2472200', address: 'Belagavi', timing: '24/7' },
    { name: 'JGMM Hospital', phone: '+91-831-2405400', address: 'Belagavi', timing: '24/7' },
  ],
  'Ballari': [
    { name: 'Vijayanagar Institute of Medical Sciences', phone: '+91-8392-244333', address: 'Ballari', timing: '24/7' },
  ],
  'Kalaburagi': [
    { name: 'Gulbarga Institute of Medical Sciences', phone: '+91-8472-220050', address: 'Kalaburagi', timing: '24/7' },
  ],
  'Davanagere': [
    { name: 'SS Institute of Medical Sciences', phone: '+91-8192-220000', address: 'Davanagere', timing: '24/7' },
  ],
  'Shivamogga': [
    { name: 'McGann Hospital', phone: '+91-8194-220000', address: 'Shivamogga', timing: '24/7' },
  ],
  'Tumakuru': [
    { name: 'Sri Siddhartha Medical College', phone: '+91-816-220000', address: 'Tumakuru', timing: '24/7' },
  ],
};

export default function HelpLineScreen() {
  const navigation = useNavigation();
  const [expandedDistrict, setExpandedDistrict] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const toggleDistrict = (district: string) => {
    setExpandedDistrict(expandedDistrict === district ? null : district);
  };

  const handleCall = (phone: string) => {
    Alert.alert(
      'Call Helpline',
      `Do you want to call ${phone}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call', onPress: () => console.log(`Calling ${phone}`) },
      ]
    );
  };

  const navigateToHospitals = () => {
    (navigation as any).navigate('Hospitals');
  };

  const navigateToPsychiatry = () => {
    (navigation as any).navigate('Psychiatry');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Icons.Phone />
        <Text style={styles.headerTitle}>Help Line</Text>
        <Text style={styles.headerSubtitle}>24/7 Emergency Support Services</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* IRCA Centers Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>IRCA Centers</Text>
          <Text style={styles.sectionSubtitle}>
            Find Integrated Rehabilitation Centers for Addicts near you
          </Text>

          {Object.keys(districtsData).map((district) => (
            <View key={district} style={styles.districtContainer}>
              <TouchableOpacity
                style={styles.districtHeader}
                onPress={() => toggleDistrict(district)}
              >
                <View style={styles.districtInfo}>
                  <Icons.MapPin />
                  <Text style={styles.districtName}>{district}</Text>
                  <Text style={styles.centerCount}>
                    {districtsData[district].length} centers
                  </Text>
                </View>
                {expandedDistrict === district ? (
                  <Icons.ChevronUp />
                ) : (
                  <Icons.ChevronDown />
                )}
              </TouchableOpacity>

              {expandedDistrict === district && (
                <View style={styles.centersList}>
                  {districtsData[district].map((center: Center, index: number) => (
                    <View key={index} style={styles.centerCard}>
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
                          <Icons.PhoneCall />
                          <TouchableOpacity onPress={() => handleCall(center.phone)}>
                            <Text style={styles.phoneText}>{center.phone}</Text>
                          </TouchableOpacity>
                        </View>
                        <View style={styles.detailRow}>
                          <Icons.Clock />
                          <Text style={styles.detailText}>{center.timing}</Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Additional Services Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Additional Services</Text>
          <Text style={styles.sectionSubtitle}>
            Access more healthcare and mental health services
          </Text>

          <View style={styles.servicesContainer}>
            <TouchableOpacity style={styles.serviceCard} onPress={navigateToHospitals}>
              <View style={styles.serviceIcon}>
                <Icons.Hospital />
              </View>
              <View style={styles.serviceInfo}>
                <Text style={styles.serviceTitle}>Hospitals</Text>
                <Text style={styles.serviceDescription}>
                  Find nearby hospitals and emergency services
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.serviceCard} onPress={navigateToPsychiatry}>
              <View style={styles.serviceIcon}>
                <Icons.Brain />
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

        {/* Emergency Contact Section */}
        <View style={styles.emergencySection}>
          <Text style={styles.emergencyTitle}>🚨 Emergency Helpline</Text>
          <Text style={styles.emergencyNumber}>112</Text>
          <Text style={styles.emergencySubtitle}>National Emergency Number</Text>
          <TouchableOpacity 
            style={styles.emergencyButton}
            onPress={() => handleCall('112')}
          >
            <Icons.Phone />
            <Text style={styles.emergencyButtonText}>Call Emergency</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#003366" />
        </View>
      )}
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
    paddingTop: 60, // Account for status bar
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
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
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
  centersList: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  centerCard: {
    backgroundColor: '#F8F9FA',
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
  emergencySection: {
    backgroundColor: '#FF4757',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 20,
  },
  emergencyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  emergencyNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  emergencySubtitle: {
    fontSize: 12,
    color: '#FFB3B3',
    marginBottom: 16,
  },
  emergencyButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  emergencyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF4757',
    marginLeft: 8,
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
