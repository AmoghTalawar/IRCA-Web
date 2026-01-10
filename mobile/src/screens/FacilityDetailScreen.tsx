import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Share,
  Dimensions,
  RefreshControl,
  Image,
  FlatList,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { getGovernmentIRCACenters, getPrivateIRCACenters, getGovernmentHospitals, getPrivateHospitals, getAllPsychiatrists, getIRCACenterDetails, IRCACenterDetails } from '../services/supabaseService';

const { width: screenWidth } = Dimensions.get('window');

type FacilityDetailRouteProp = RouteProp<{
  FacilityDetail: {
    facilityId: string;
    facilityType: 'irca' | 'hospital' | 'psychiatrist';
    facilityName: string;
  };
}, 'FacilityDetail'>;

export default function FacilityDetailScreen() {
  const route = useRoute<FacilityDetailRouteProp>();
  const navigation = useNavigation();
  const { facilityId, facilityType, facilityName } = route.params;
  
  const [facilityDetails, setFacilityDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    if (facilityDetails && facilityDetails.images && facilityDetails.images.length > 0) {
      const interval = setInterval(() => {
        setCurrentImageIndex((prevIndex) =>
          prevIndex === facilityDetails.images.length - 1 ? 0 : prevIndex + 1
        );
      }, 4000);

      return () => clearInterval(interval);
    }
  }, [facilityDetails?.images]);

  const nextImage = () => {
    if (facilityDetails && facilityDetails.images) {
      setCurrentImageIndex((prevIndex) =>
        prevIndex === facilityDetails.images.length - 1 ? 0 : prevIndex + 1
      );
    }
  };

  const prevImage = () => {
    if (facilityDetails && facilityDetails.images) {
      setCurrentImageIndex((prevIndex) =>
        prevIndex === 0 ? facilityDetails.images.length - 1 : prevIndex - 1
      );
    }
  };

  const goToImage = (index: number) => {
    setCurrentImageIndex(index);
  };

  const openImageModal = (imageSrc: string) => {
    setSelectedImage(imageSrc);
  };

  const closeImageModal = () => {
    setSelectedImage(null);
  };

  useEffect(() => {
    loadFacilityDetails();
  }, [loadFacilityDetails]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadFacilityDetails();
    setIsRefreshing(false);
  };

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    // In a real app, you would scroll to the section
  };

  const loadFacilityDetails = useCallback(async () => {
    try {
      console.log('Loading facility details for:', facilityId, facilityType);
      
      if (facilityType === 'irca') {
        // Get detailed IRCA center information from database using center_id
        console.log('Fetching IRCA details for center_id:', facilityId);
        const centerDetails = await getIRCACenterDetails(facilityId);
        console.log('IRCA details result:', centerDetails);
        
        if (centerDetails) {
          console.log('Setting facility details from database:', centerDetails);
          setFacilityDetails({
            id: centerDetails.id,
            center_id: centerDetails.center_id,
            name: centerDetails.title,
            type: 'irca',
            location: centerDetails.location,
            phone: centerDetails.phone,
            email: centerDetails.email,
            overview: centerDetails.overview,
            services: centerDetails.services || [],
            staff: centerDetails.staff || [],
            contact: centerDetails.contact || {},
            beds: centerDetails.beds,
            rating: centerDetails.rating,
            established_year: centerDetails.established_year,
            images: centerDetails.images || [],
            verified: true,
            accredited: true,
            testimonials: [], // Empty for now
          });
        } else {
          console.log('No detailed data found for center_id:', facilityId);
          setFacilityDetails(null);
        }
      } else if (facilityType === 'hospital') {
        // Get hospital details
        const hospitals = [...await getGovernmentHospitals(), ...await getPrivateHospitals()];
        const hospital = hospitals.find(h => h.id === facilityId);
        
        if (hospital) {
          setFacilityDetails({
            id: hospital.id,
            name: hospital.hospital,
            type: 'hospital',
            district: hospital.city,
            address: hospital.city,
            phone: '+91-80-12345678',
            email: 'info@hospital.com',
            overview: `${hospital.hospital} is a ${hospital.type} healthcare facility located in ${hospital.city}, Karnataka. We provide comprehensive medical services with state-of-the-art equipment and experienced medical staff.`,
            services: [
              'Emergency Care',
              'Outpatient Services',
              'Inpatient Care',
              'Laboratory Services',
              'Radiology Services',
              'Pharmacy Services'
            ],
            contact: {
              operating_hours: '24/7 Emergency Services',
              website: 'https://hospital.example.com',
              helpline: '+91-80-12345678',
            },
            beds: '100+',
            rating: 4.5,
            established_year: hospital.hospital.includes('Government') ? 1995 : 2005,
            category: hospital.type,
            verified: true,
            accredited: true,
            images: [],
            staff: [],
            testimonials: [],
          });
        }
      } else if (facilityType === 'psychiatrist') {
        // Get psychiatrist details
        const psychiatrists = await getAllPsychiatrists();
        const psychiatrist = psychiatrists.find(p => p.id === facilityId);
        
        if (psychiatrist) {
          setFacilityDetails({
            id: psychiatrist.id,
            name: psychiatrist.name,
            type: 'psychiatrist',
            district: psychiatrist.city,
            address: psychiatrist.city,
            phone: '+91-80-987654321',
            email: `${psychiatrist.name.toLowerCase().replace(/\s+/g, '.')}@clinic.com`,
            overview: `Dr. ${psychiatrist.name} is a ${psychiatrist.specialty} specialist practicing in ${psychiatrist.city}, Karnataka. With years of experience in mental health care, Dr. ${psychiatrist.name} provides comprehensive psychiatric evaluation and treatment.`,
            services: [
              'Psychiatric Consultation',
              'Counseling',
              'Mental Health Assessment',
              'Medication Management',
              'Therapy Sessions',
              'Follow-up Care'
            ],
            contact: {
              operating_hours: 'Mon-Fri: 9AM-5PM, Sat: 9AM-1PM',
              website: 'https://clinic.example.com',
              helpline: '+91-80-987654321',
            },
            beds: 'N/A',
            rating: 4.8,
            established_year: 2010,
            specialty: psychiatrist.specialty,
            affiliation: psychiatrist.affiliation,
            verified: true,
            accredited: true,
            images: [],
            staff: [],
            testimonials: [],
          });
        }
      }
    } catch (error) {
      console.error('Error loading facility details:', error);
      Alert.alert('Error', 'Failed to load facility details');
    } finally {
      setIsLoading(false);
    }
  }, [facilityId, facilityType]);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out ${facilityName}, a ${facilityType} facility in Karnataka.`,
        title: facilityName,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleWebsite = () => {
    if (facilityDetails?.contact?.website) {
      Alert.alert('Website', `Would open: ${facilityDetails.contact.website}`);
      // In a real app, you'd use Linking.openURL(website)
    }
  };

  const handleCall = () => {
    if (facilityDetails?.phone?.[0]) {
      Alert.alert('Call Facility', `Would call: ${facilityDetails.phone[0]}`);
      // In a real app, you'd use Linking.openURL(`tel:${phone}`)
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0077B6" />
        <Text style={styles.loadingText}>Loading center details...</Text>
      </View>
    );
  }

  if (!facilityDetails) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorTitle}>Center Not Found</Text>
        <Text style={styles.errorText}>The IRCA center you're looking for doesn't exist.</Text>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Return Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const navigationItems = [
    { id: 'overview', label: 'Overview', icon: 'ℹ️' },
    { id: 'services', label: 'Services', icon: '🏥' },
    { id: 'gallery', label: 'Gallery', icon: '📷' },
    { id: 'staff', label: 'Staff', icon: '👥' },
    { id: 'contact', label: 'Contact', icon: '📞' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{facilityDetails.name || 'Center Details'}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={['#003366']} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>{facilityDetails.name}</Text>
            
            <View style={styles.badgeContainer}>
              <View style={styles.districtBadge}>
                <Text style={styles.badgeText}>📍 {facilityDetails.location || facilityDetails.district}</Text>
              </View>
              {facilityDetails.verified && (
                <View style={styles.verifiedBadge}>
                  <Text style={styles.badgeText}>✓ Verified</Text>
                </View>
              )}
            </View>

            <Text style={styles.heroDescription}>{facilityDetails.location || facilityDetails.address}</Text>

            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statIcon}>🛏️</Text>
                <Text style={styles.statValue}>{facilityDetails.beds} beds</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statIcon}>👥</Text>
                <Text style={styles.statValue}>Est. {facilityDetails.established_year}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statIcon}>⭐</Text>
                <Text style={styles.statValue}>{facilityDetails.rating}/5</Text>
              </View>
            </View>
          </View>

          {/* Contact Card */}
          <View style={styles.contactCard}>
            <Text style={styles.contactCardTitle}>📞 Contact Info</Text>
            <View style={styles.contactRow}>
              <Text style={styles.contactLabel}>Phone</Text>
              <Text style={styles.contactValue}>{Array.isArray(facilityDetails.phone) ? facilityDetails.phone[0] : facilityDetails.phone}</Text>
            </View>
            <View style={styles.contactRow}>
              <Text style={styles.contactLabel}>Email</Text>
              <Text style={styles.contactValue} numberOfLines={1}>{facilityDetails.email}</Text>
            </View>
            <View style={[styles.contactRow, styles.successRow]}>
              <Text style={[styles.contactLabel, styles.successText]}>Hours</Text>
              <Text style={[styles.contactValue, styles.successText]}>{facilityDetails.contact?.operating_hours || '24/7'}</Text>
            </View>
          </View>
        </View>

        {/* Navigation */}
        <View style={styles.navigationSection}>
          <Text style={styles.navigationTitle}>Quick Navigation</Text>
          <View style={styles.navigationGrid}>
            {navigationItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.navigationItem,
                  activeSection === item.id && styles.activeNavigationItem
                ]}
                onPress={() => scrollToSection(item.id)}
              >
                <Text style={styles.navigationIcon}>{item.icon}</Text>
                <Text style={[
                  styles.navigationLabel,
                  activeSection === item.id && styles.activeNavigationLabel
                ]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Overview Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ℹ️ About This Facility</Text>
          <View style={styles.card}>
            <Text style={styles.overviewText}>{facilityDetails.overview}</Text>
            
            <View style={styles.featureGrid}>
              <View style={styles.featureItem}>
                <Text style={styles.featureValue}>{facilityDetails.beds}</Text>
                <Text style={styles.featureLabel}>Treatment Beds</Text>
              </View>
              <View style={styles.featureItem}>
                <Text style={styles.featureValue}>{facilityDetails.rating}/5</Text>
                <Text style={styles.featureLabel}>Rating</Text>
              </View>
              <View style={styles.featureItem}>
                <Text style={styles.featureValue}>{facilityDetails.established_year}</Text>
                <Text style={styles.featureLabel}>Established</Text>
              </View>
            </View>

            <View style={styles.checklistContainer}>
              <View style={styles.checklistItem}>
                <Text style={styles.checklistText}>✓ Licensed Rehabilitation Center</Text>
              </View>
              <View style={styles.checklistItem}>
                <Text style={styles.checklistText}>✓ Professional Medical Staff</Text>
              </View>
              <View style={styles.checklistItem}>
                <Text style={styles.checklistText}>✓ Evidence-based Treatment</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Services Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏥 Our Services</Text>
          <View style={styles.servicesGrid}>
            {facilityDetails.services && facilityDetails.services.length > 0 ? (
              facilityDetails.services.map((service: string, index: number) => (
                <View key={index} style={styles.serviceCard}>
                  <View style={styles.serviceHeader}>
                    <Text style={styles.serviceIcon}>🏥</Text>
                    <Text style={styles.serviceTitle}>{service}</Text>
                  </View>
                  <Text style={styles.serviceDescription}>Professional {service.toLowerCase()} with expert care</Text>
                  <View style={styles.serviceBadge}>
                    <Text style={styles.serviceBadgeText}>Available</Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.card}>
                <Text style={styles.noDataText}>Services information not available</Text>
              </View>
            )}
          </View>
        </View>

        {/* Gallery Section - Only show if center has images */}
        {facilityDetails.images && facilityDetails.images.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📷 Facility Gallery</Text>
            <View style={styles.galleryGrid}>
              {facilityDetails.images.map((image: string, index: number) => (
                <View key={index} style={styles.galleryItem}>
                  {image.startsWith('http') ? (
                    <Image 
                      source={{ uri: image }} 
                      style={styles.galleryImage}
                    />
                  ) : (
                    <View style={styles.galleryPlaceholder}>
                      <Text style={styles.galleryPlaceholderText}>📷 Photo {index + 1}</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Staff Section - Only show if center has staff data */}
        {facilityDetails.staff && facilityDetails.staff.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>👥 Our Medical Team</Text>
            <View style={styles.staffGrid}>
              {facilityDetails.staff.map((staff: any, index: number) => (
                <View key={index} style={styles.staffCard}>
                  <View style={styles.staffHeader}>
                    <View style={styles.staffAvatar}>
                      <Text style={styles.staffAvatarText}>👤</Text>
                    </View>
                    <Text style={styles.staffName}>{staff.name}</Text>
                  </View>
                  <View style={styles.staffDetails}>
                    <Text style={styles.staffRole}>{staff.designation}</Text>
                    <Text style={styles.staffQualification}>{staff.qualification}</Text>
                  </View>
                  <View style={styles.staffBadge}>
                    <Text style={styles.staffBadgeText}>Available</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Contact Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📞 Contact Information</Text>
          <View style={styles.card}>
            <View style={styles.contactInfoRow}>
              <Text style={styles.contactInfoIcon}>📞</Text>
              <View style={styles.contactInfoContent}>
                <Text style={styles.contactInfoLabel}>Phone Number</Text>
                <Text style={styles.contactInfoValue}>{Array.isArray(facilityDetails.phone) ? facilityDetails.phone.join(', ') : facilityDetails.phone}</Text>
              </View>
            </View>
            
            <View style={styles.contactInfoRow}>
              <Text style={styles.contactInfoIcon}>✉️</Text>
              <View style={styles.contactInfoContent}>
                <Text style={styles.contactInfoLabel}>Email Address</Text>
                <Text style={styles.contactInfoValue}>{facilityDetails.email}</Text>
              </View>
            </View>
            
            <View style={styles.contactInfoRow}>
              <Text style={styles.contactInfoIcon}>📍</Text>
              <View style={styles.contactInfoContent}>
                <Text style={styles.contactInfoLabel}>Address</Text>
                <Text style={styles.contactInfoValue}>{facilityDetails.location || facilityDetails.address}</Text>
              </View>
            </View>
            
            <View style={styles.contactInfoRow}>
              <Text style={styles.contactInfoIcon}>🕒</Text>
              <View style={styles.contactInfoContent}>
                <Text style={styles.contactInfoLabel}>Operating Hours</Text>
                <Text style={styles.contactInfoValue}>{facilityDetails.contact?.operating_hours || 'Contact center for hours'}</Text>
              </View>
            </View>

            {/* Emergency Contact */}
            <View style={styles.emergencyCard}>
              <Text style={styles.emergencyTitle}>Emergency Contact</Text>
              <View style={styles.emergencyContent}>
                <Text style={styles.emergencyIcon}>📞</Text>
                <View>
                  <Text style={styles.emergencyLabel}>Emergency Helpline</Text>
                  <Text style={styles.emergencyNumber}>{facilityDetails.contact?.helpline || '14446 (Nasha Mukt Bharat Abhiyaan)'}</Text>
                  <Text style={styles.emergencySubtext}>Available 24/7 for emergencies</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>📞 Call Now</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionButton, styles.secondaryActionButton]}>
            <Text style={styles.actionButtonText}>🧭 Get Directions</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footerSpacer} />
      </ScrollView>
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
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: 60, // Account for status bar
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginHorizontal: 16,
  },
  headerSpacer: {
    width: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#0077B6',
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#495057',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 16,
    color: '#6C757D',
    textAlign: 'center',
    marginBottom: 16,
  },
  errorSubtitle: {
    fontSize: 16,
    color: '#6C757D',
    textAlign: 'center',
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#003366',
  },
  backButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginHorizontal: 16,
  },
  shareButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  shareButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  heroSection: {
    backgroundColor: '#003366',
    padding: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  heroContent: {
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  districtBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  verifiedBadge: {
    backgroundColor: '#28A745',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  heroDescription: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 16,
    lineHeight: 22,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  statItem: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 16,
    marginBottom: 4,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  contactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  contactCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#003366',
    marginBottom: 12,
  },
  contactRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F5',
  },
  contactLabel: {
    fontSize: 14,
    color: '#6C757D',
    fontWeight: '500',
  },
  contactValue: {
    fontSize: 14,
    color: '#003366',
    fontWeight: '700',
    flex: 1,
    textAlign: 'right',
  },
  successRow: {
    backgroundColor: '#D4EDDA',
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  successText: {
    color: '#155724',
  },
  navigationSection: {
    padding: 20,
  },
  navigationTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#003366',
    marginBottom: 16,
  },
  navigationGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  navigationItem: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  activeNavigationItem: {
    backgroundColor: '#003366',
    borderColor: '#003366',
  },
  navigationIcon: {
    fontSize: 16,
    marginBottom: 4,
  },
  navigationLabel: {
    fontSize: 12,
    color: '#495057',
    fontWeight: '500',
    textAlign: 'center',
  },
  activeNavigationLabel: {
    color: '#FFFFFF',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#003366',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E9ECEF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  overviewText: {
    fontSize: 16,
    color: '#495057',
    lineHeight: 22,
    marginBottom: 16,
  },
  featureGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  featureItem: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: 'center',
  },
  featureValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#003366',
    marginBottom: 4,
  },
  featureLabel: {
    fontSize: 12,
    color: '#6C757D',
    textAlign: 'center',
  },
  checklistContainer: {
    gap: 8,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  checklistText: {
    fontSize: 14,
    color: '#495057',
    marginLeft: 8,
  },
  servicesGrid: {
    gap: 16,
  },
  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E9ECEF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  serviceIcon: {
    fontSize: 20,
    marginBottom: 8,
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#003366',
    marginBottom: 8,
  },
  serviceDescription: {
    fontSize: 14,
    color: '#6C757D',
    marginBottom: 12,
    lineHeight: 18,
  },
  serviceBadge: {
    backgroundColor: '#D4EDDA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  serviceBadgeText: {
    fontSize: 12,
    color: '#155724',
    fontWeight: '600',
  },
  serviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  noDataText: {
    fontSize: 16,
    color: '#6C757D',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  galleryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  galleryItem: {
    width: (screenWidth - 56) / 2, // 2 columns with padding
    height: 120,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E9ECEF',
    overflow: 'hidden',
  },
  galleryImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  galleryPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  galleryPlaceholderText: {
    fontSize: 14,
    color: '#6C757D',
    fontWeight: '500',
  },
  staffGrid: {
    gap: 16,
  },
  staffCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E9ECEF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
    alignItems: 'center',
  },
  staffAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  staffAvatarText: {
    fontSize: 24,
  },
  staffName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#003366',
    marginBottom: 4,
    textAlign: 'center',
  },
  staffRole: {
    fontSize: 14,
    color: '#6C757D',
    fontWeight: '500',
    marginBottom: 4,
    textAlign: 'center',
  },
  staffQualification: {
    fontSize: 12,
    color: '#6C757D',
    marginBottom: 8,
    textAlign: 'center',
  },
  staffBadge: {
    backgroundColor: '#D4EDDA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  staffBadgeText: {
    fontSize: 12,
    color: '#155724',
    fontWeight: '600',
  },
  staffHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  staffDetails: {
    alignItems: 'center',
    marginBottom: 12,
  },
  contactInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F5',
  },
  contactInfoIcon: {
    fontSize: 20,
    marginRight: 16,
    width: 24,
    textAlign: 'center',
  },
  contactInfoContent: {
    flex: 1,
  },
  contactInfoLabel: {
    fontSize: 14,
    color: '#6C757D',
    fontWeight: '500',
    marginBottom: 2,
  },
  contactInfoValue: {
    fontSize: 16,
    color: '#003366',
    fontWeight: '600',
  },
  emergencyCard: {
    backgroundColor: '#FFF3CD',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#FFEAA7',
  },
  emergencyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#856404',
    marginBottom: 12,
  },
  emergencyContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emergencyIcon: {
    fontSize: 24,
    marginRight: 12,
    color: '#856404',
  },
  emergencyLabel: {
    fontSize: 14,
    color: '#856404',
    fontWeight: '600',
    marginBottom: 2,
  },
  emergencyNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: '#856404',
    marginBottom: 2,
  },
  emergencySubtext: {
    fontSize: 12,
    color: '#856404',
  },
  actionSection: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#003366',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  secondaryActionButton: {
    backgroundColor: '#6C757D',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  footerSpacer: {
    height: 40,
  },
});
