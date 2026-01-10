import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome } from '@expo/vector-icons';
import {
  getAllSobrietyTrackers,
  getUserMilestones,
  initializeSobrietyTracker,
  recordRelapse,
  updateSobrietyTracker,
  getUserGoals,
  createUserGoal,
  getDailyTrackingLogs,
  stopSobrietyTracker,
  SobrietyTracker,
  DailyTrackingLog
} from '../services/profileTrackerService';

// Interfaces matching the logic
interface ExtendedSobrietyTracker extends SobrietyTracker {
  daily_cost?: number;
}

interface Goal {
  id: string;
  user_id: string;
  goal_type: string;
  goal_description: string;
  target_value: number;
  target_date?: string;
  progress_unit: string;
  current_progress: number;
  created_at: string;
  updated_at: string;
}

interface Milestone {
  id: string;
  user_id: string;
  tracker_id: string;
  milestone_type: string;
  days_achieved: number;
  financial_savings: number;
  date_achieved: string;
  created_at: string;
}

export default function TrackerScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();

  // State management
  const [trackers, setTrackers] = useState<ExtendedSobrietyTracker[]>([]);
  const [allTrackers, setAllTrackers] = useState<ExtendedSobrietyTracker[]>([]); // ALL trackers including stopped
  const [activeTracker, setActiveTracker] = useState<ExtendedSobrietyTracker | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [trackingLogs, setTrackingLogs] = useState<DailyTrackingLog[]>([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // UI state
  const [showAddTracker, setShowAddTracker] = useState(false);
  const [showRelapseForm, setShowRelapseForm] = useState(false);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // Form states
  const [newTracker, setNewTracker] = useState({
    addiction_type: '',
    daily_cost: ''
  });
  const [relapseData, setRelapseData] = useState({
    triggers: [] as string[],
    notes: ''
  });
  const [newGoal, setNewGoal] = useState({
    goal_type: 'sobriety',
    goal_description: '',
    target_value: '',
    target_date: '',
    progress_unit: 'days'
  });

  // Timer state
  const [elapsedTime, setElapsedTime] = useState<string>('0m 0s');

  const triggersList = [
    'At certain times, I feel like drinking',
    'Feeling bored',
    'Loneliness',
    'Nearby bars',
    'Family tension',
    'Friends circle',
    'Tiredness',
    'Financial stress',
    'Work tension',
    'Love failure',
    'Having doubts',
    'Family history of alcoholism'
  ];

  // Timer Effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeTracker?.is_active && activeTracker?.start_date) {
      const updateTimer = () => {
        const now = new Date();
        const start = new Date(activeTracker.start_date);
        const diff = now.getTime() - start.getTime();

        if (diff < 0) {
          setElapsedTime('0m 0s');
          return;
        }

        const months = Math.floor(diff / (1000 * 60 * 60 * 24 * 30));
        const days = Math.floor((diff % (1000 * 60 * 60 * 24 * 30)) / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        let timeString = '';
        if (months > 0) timeString += `${months}m `;
        if (days > 0) timeString += `${days}d `;
        if (hours > 0) timeString += `${hours}h `;
        timeString += `${minutes}m ${seconds}s`;
        setElapsedTime(timeString);
      };

      updateTimer();
      interval = setInterval(updateTimer, 1000);
    } else {
      setElapsedTime('0m 0s'); // Or show duration if paused? Web code resets to 0m 0s or elapsed 'so far'? 
      // Web code `formatElapsedTime` calculates `endDate || new Date()`.
      // If paused, end_date might be null but we want to show elapsed until pause? 
      // `updateSobrietyTracker` (toggle) doesn't set end_date in DB usually, just is_active=false. 
      // So if paused, we might want to show time since start? Or static?
      // For now, matching web behavior approximately. 
      if (activeTracker && !activeTracker.is_active) {
        // Calculate elapsed time from start to now (or when paused if we tracked that, but simpler to just show current diff or 0)
        // The web code uses `activeTracker.is_active` check inside `updateTimer`.
        // If not active, it clears interval.
        // Let's just leave it as is.
      }
    }
    return () => clearInterval(interval);
  }, [activeTracker?.is_active, activeTracker?.start_date]);

  // Data fetching
  const fetchUserData = useCallback(async () => {
    if (!user) {
      console.log('❌ No user found, skipping data fetch');
      return;
    }

    try {
      setLoading(true);
      console.log('🔄 Fetching tracker data for user:', user.id);

      const [trackersResponse, goalsResponse, milestonesResponse] = await Promise.all([
        getAllSobrietyTrackers(user.id),
        getUserGoals(user.id),
        getUserMilestones(user.id)
      ]);

      console.log('📊 Trackers Response:', {
        success: trackersResponse.success,
        dataLength: trackersResponse.data?.length,
        data: trackersResponse.data
      });

      console.log('🎯 Goals Response:', {
        success: goalsResponse.success,
        dataLength: goalsResponse.data?.length
      });

      console.log('🏆 Milestones Response:', {
        success: milestonesResponse.success,
        dataLength: milestonesResponse.data?.length
      });

      try {
        const logsResponse = await getDailyTrackingLogs(user.id, '', '');
        if (logsResponse.success && logsResponse.data) {
          console.log('📝 Daily Logs:', logsResponse.data.length, 'logs found');
          setTrackingLogs(logsResponse.data);
        }
      } catch (e) {
        console.warn('⚠️ Failed to load daily logs:', e);
      }

      if (trackersResponse.success && trackersResponse.data) {
        const fetchedTrackers = trackersResponse.data as ExtendedSobrietyTracker[];
        console.log('✅ All trackers:', fetchedTrackers.length);

        // Store ALL trackers for history
        setAllTrackers(fetchedTrackers);

        // Filter: Show Active OR Paused (meaning not stopped/deleted). 
        // We assume 'Stopped' sets end_date. 'Paused' sets is_active=false but keeps end_date=null.
        const currentTrackers = fetchedTrackers.filter(t => !t.end_date);
        console.log('✅ Current (non-stopped) trackers:', currentTrackers.length);

        setTrackers(currentTrackers);

        // Logic to select active tracker
        // 1. Prefer active tracker (is_active=true, no end_date)
        const active = currentTrackers.find(t => t.is_active);
        if (active) {
          console.log('✅ Active tracker found:', active.addiction_type);
          setActiveTracker(active);
        }
        // 2. If no active, use first paused tracker (is_active=false, no end_date)
        else if (currentTrackers.length > 0) {
          console.log('⏸️ No active tracker, using first paused:', currentTrackers[0].addiction_type);
          setActiveTracker(currentTrackers[0]);
        }
        // 3. If all trackers are stopped, show the most recent one for reference
        else if (fetchedTrackers.length > 0) {
          const mostRecent = fetchedTrackers.sort((a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )[0];
          console.log('📊 All trackers stopped, showing most recent:', mostRecent.addiction_type);
          setActiveTracker(mostRecent);
        }
        // 4. No trackers at all
        else {
          console.log('❌ No trackers available');
          setActiveTracker(null);
        }
      } else {
        console.log('❌ Failed to fetch trackers:', trackersResponse.message);
        if (trackersResponse.error) {
          Alert.alert('Database Error', `Failed to load trackers: ${trackersResponse.message}\n\nPlease ensure you have created a tracker first.`);
        }
      }

      if (goalsResponse.success && goalsResponse.data) {
        console.log('✅ Goals loaded:', goalsResponse.data.length);
        setGoals(goalsResponse.data);
      }

      if (milestonesResponse.success && milestonesResponse.data) {
        console.log('✅ Milestones loaded:', milestonesResponse.data.length);
        setMilestones(milestonesResponse.data as Milestone[]);
      }

    } catch (err) {
      console.error('❌ Error fetching tracker data:', err);
      Alert.alert('Error', 'Failed to load tracker data. Please check your connection and try again.');
    } finally {
      setLoading(false);
      console.log('✅ Data fetch complete');
    }
  }, [user]);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  // Derived calculations
  const getCurrentStreak = () => activeTracker?.current_streak_days || 0;
  const getLongestStreak = () => activeTracker?.longest_streak_days || 0;
  const getTotalRelapses = () => activeTracker?.relapses_count || 0;
  const getTotalDaysSober = () => activeTracker?.total_sobriety_days || 0;
  const getLastRelapseDate = () => activeTracker?.last_relapse_date ? new Date(activeTracker.last_relapse_date).toLocaleDateString() : 'None';

  const calculateProjectedSavings = () => {
    if (!activeTracker) return 0;
    const currentDays = activeTracker?.current_streak_days || 0;
    // If streak is 0, projection is 0? Or based on 365 days of future?
    // Web code: currentDays * daily_cost * 365 -> This seems to project *based on current streak*?
    // "Projected Annual: If current streak continues" implies 365 * cost. 
    // Note: Web code logic: `currentDays * daily_cost * 365` -> This is huge if currentDays > 1. 
    // It likely means `daily_cost * 365`.
    // Let's use `activeTracker.daily_cost * 365`.
    return (activeTracker.daily_cost || 0) * 365;
  };

  // Suggestions logic
  const generateSuggestions = (triggers: string[]) => {
    const suggestionMap: { [key: string]: string[] } = {
      'At certain times, I feel like drinking': ['Set up alternative activities', 'Create a routine', 'Practice mindfulness'],
      'Feeling bored': ['Find hobbies', 'Join support groups', 'Exercise'],
      'Loneliness': ['Connect with support', 'Attend meetings', 'Call a friend'],
      'Nearby bars': ['Take different routes', 'Remove yourself', 'Accountability partner'],
      'Family tension': ['Communication skills', 'Family counseling', 'Boundaries'],
      'Friends circle': ['Find sober friends', 'Be honest', 'Avoid high-risk social'],
      'Tiredness': ['Sleep schedule', 'Stress reduction', 'Pause decisions'],
      'Financial stress': ['Budget plan', 'Financial counseling', 'Focus on savings'],
      'Work tension': ['Stress management', 'Deep breathing', 'Talk to HR'],
      'Love failure': ['Time to heal', 'Focus on self-care', 'Therapy'],
      'Having doubts': ['Remind reasons', 'Talk to sponsor', 'Review progress'],
      'Family history of alcoholism': ['Genetics ≠ Fate', 'Be vigilant', 'Counseling']
    };
    const allSuggestions: string[] = [];
    triggers.forEach(t => {
      if (suggestionMap[t]) allSuggestions.push(...suggestionMap[t]);
    });
    if (allSuggestions.length === 0) allSuggestions.push('Call sponsor', 'Attend meeting', 'Deep breathing');
    return [...new Set(allSuggestions)].slice(0, 5);
  };

  // Handlers
  const handleAddTracker = async () => {
    if (!newTracker.addiction_type || !user) return;
    try {
      setActionLoading(true);
      const res = await initializeSobrietyTracker(user.id, newTracker.addiction_type, undefined, Number(newTracker.daily_cost) || 0);
      if (res.success) {
        await fetchUserData();
        setShowAddTracker(false); // Close form
        setNewTracker({ addiction_type: '', daily_cost: '' });
        Alert.alert('Success', 'Tracker started!');
      } else {
        Alert.alert('Error', res.message);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleTracker = async () => {
    if (!activeTracker || !user) return;
    try {
      setActionLoading(true);
      const res = await updateSobrietyTracker(user.id, activeTracker.addiction_type, !activeTracker.is_active);
      if (res.success) {
        await fetchUserData();
      } else {
        Alert.alert('Error', res.message);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleStopTracker = async () => {
    if (!activeTracker) return;
    Alert.alert('Stop Tracker', 'Are you sure? This will end your streak and remove it from active trackers.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Stop', style: 'destructive', onPress: async () => {
          setActionLoading(true);
          const res = await stopSobrietyTracker(activeTracker.id);
          if (res.success) {
            await fetchUserData();
          }
          setActionLoading(false);
        }
      }
    ]);
  };

  const handleRecordRelapse = async () => {
    if (!activeTracker || !user) return;
    try {
      setActionLoading(true);
      const res = await recordRelapse(user.id, activeTracker.addiction_type, new Date().toISOString(), relapseData.triggers, relapseData.notes);
      if (res.success) {
        await fetchUserData();
        setShowRelapseForm(false);
        setRelapseData({ triggers: [], notes: '' });
        setSuggestions(generateSuggestions(relapseData.triggers));
        setShowSuggestions(true);
      } else {
        Alert.alert('Error', res.message);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddGoal = async () => {
    if (!user || !newGoal.goal_description) return;
    try {
      setActionLoading(true);
      const res = await createUserGoal(user.id, { ...newGoal, target_value: Number(newGoal.target_value) });
      if (res.success) {
        await fetchUserData();
        setShowAddGoal(false);
        setNewGoal({ goal_type: 'sobriety', goal_description: '', target_value: '', target_date: '', progress_unit: 'days' });
      } else {
        Alert.alert('Error', res.message);
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Render Helpers
  const formatCurrency = (amount: number) => `₹${amount.toLocaleString()}`;

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#003366" /></View>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Page Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Sobriety Tracker</Text>
        <Pressable onPress={() => setShowHistory(!showHistory)} style={styles.historyBtn}>
          <FontAwesome name="history" size={16} color="#003366" />
          <Text style={styles.historyBtnText}>{showHistory ? 'Hide History' : 'History'}</Text>
        </Pressable>
      </View>

      {/* Main Dashboard Card */}
      <View style={[styles.card, styles.dashboardCard]}>
        {/* Card Header */}
        <View style={styles.cardHeader}>
          <FontAwesome name="calendar" size={18} color="#003366" />
          <Text style={styles.cardTitle}>Sobriety Tracker</Text>
          {activeTracker ? (
            <View style={[styles.badge, activeTracker.is_active ? styles.badgeSuccess : styles.badgeSecondary]}>
              <Text style={styles.badgeText}>
                {activeTracker.end_date ? 'No Tracker Active' : (activeTracker.is_active ? 'Active' : 'Paused')}
              </Text>
            </View>
          ) : (
            <View style={[styles.badge, styles.badgeSecondary]}>
              <Text style={styles.badgeText}>Not Set</Text>
            </View>
          )}
        </View>

        {/* Selection Dropdown Simulation */}
        {trackers.length > 1 && (
          <View style={styles.dropdownContainer}>
            <Text style={styles.label}>Select Tracker</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: 'row', marginBottom: 10 }}>
              {trackers.map(t => (
                <Pressable
                  key={t.id}
                  onPress={() => setActiveTracker(t)}
                  style={[
                    styles.trackerTab,
                    activeTracker?.id === t.id && styles.trackerTabActive
                  ]}
                >
                  <Text style={[styles.trackerTabText, activeTracker?.id === t.id && styles.trackerTabTextActive]}>{t.addiction_type}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Timer Active */}
        {activeTracker?.is_active && (
          <View style={styles.timerBox}>
            <Text style={styles.timerLabel}>You are sober since</Text>
            <Text style={styles.timerValue}>{elapsedTime}</Text>
          </View>
        )}

        {/* Daily Cost Active */}
        {activeTracker && (
          <View style={styles.costBox}>
            <Text style={styles.costText}>
              Daily Cost: <Text style={styles.costValue}>{formatCurrency(activeTracker.daily_cost || 0)}</Text>
            </Text>
          </View>
        )}

        {/* Controls */}
        <View style={styles.controlsRow}>
          <Pressable
            style={[styles.btn, activeTracker?.is_active ? styles.btnSecondary : styles.btnPrimary, { flex: 1 }]}
            onPress={handleToggleTracker}
            disabled={actionLoading || !activeTracker}
          >
            <FontAwesome name={activeTracker?.is_active ? "pause" : "play"} size={14} color={activeTracker?.is_active ? "#495057" : "#FFF"} />
            <Text style={activeTracker?.is_active ? styles.btnTextSecondary : styles.btnTextPrimary}>
              {activeTracker?.is_active ? "Pause Tracker" : "Start Tracker"}
            </Text>
          </Pressable>

          {activeTracker?.is_active && (
            <Pressable
              style={[styles.btn, styles.btnOutline, { flex: 1 }]}
              onPress={() => setShowRelapseForm(!showRelapseForm)}
              disabled={actionLoading}
            >
              <FontAwesome name="square-o" size={14} color="#495057" />
              <Text style={styles.btnTextOutline}>Record Relapse</Text>
            </Pressable>
          )}

          <Pressable
            style={[styles.btn, styles.btnDangerOutline, { flex: 1 }]}
            onPress={handleStopTracker}
            disabled={actionLoading || !activeTracker}
          >
            <FontAwesome name="stop" size={14} color="#dc3545" />
            <Text style={styles.btnTextDanger}>Stop Tracker</Text>
          </Pressable>
        </View>

        {/* Add New Tracker Toggle */}
        <View style={{ marginBottom: 16 }}>
          <Pressable
            style={[styles.btn, styles.btnOutline, { justifyContent: 'center' }]}
            onPress={() => setShowAddTracker(!showAddTracker)}
          >
            <FontAwesome name={showAddTracker ? "minus" : "plus"} size={14} color="#495057" />
            <Text style={styles.btnTextOutline}>{showAddTracker ? "Cancel" : "Add New Tracker"}</Text>
          </Pressable>

          {showAddTracker && (
            <View style={styles.addForm}>
              <Text style={styles.formSectionTitle}>Add New Tracker</Text>

              <Text style={styles.label}>Addiction Type</Text>
              <TextInput
                placeholder="e.g., alcohol, smoking"
                style={styles.input}
                value={newTracker.addiction_type}
                onChangeText={t => setNewTracker({ ...newTracker, addiction_type: t })}
              />

              <Text style={styles.label}>Average Daily Cost (INR)</Text>
              <TextInput
                placeholder="0"
                style={styles.input}
                keyboardType="numeric"
                value={newTracker.daily_cost}
                onChangeText={t => setNewTracker({ ...newTracker, daily_cost: t })}
              />

              <Pressable style={[styles.btn, styles.btnPrimary, { width: '100%' }]} onPress={handleAddTracker}>
                <Text style={styles.btnTextPrimary}>Start Tracking</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{getCurrentStreak()}</Text>
            <Text style={styles.statLabel}>Current Streak{'\n'}days</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{activeTracker?.longest_streak_days || 0}</Text>
            <Text style={styles.statLabel}>Longest Streak{'\n'}days</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{activeTracker?.total_sobriety_days || 0}</Text>
            <Text style={styles.statLabel}>Total Days{'\n'}sober</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{getTotalRelapses()}</Text>
            <Text style={styles.statLabel}>Relapses{'\n'}recorded</Text>
          </View>
        </View>

        {/* Total Cost Saved */}
        {activeTracker && activeTracker.daily_cost && activeTracker.daily_cost > 0 && (
          <View style={{ marginTop: 16, padding: 12, backgroundColor: '#d1f2eb', borderRadius: 8, borderWidth: 1, borderColor: '#1e7e34' }}>
            <Text style={{ fontSize: 12, color: '#155724', marginBottom: 4 }}>Total Cost Saved</Text>
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#155724' }}>
              {formatCurrency((activeTracker.total_sobriety_days || 0) * (activeTracker.daily_cost || 0))}
            </Text>
            <Text style={{ fontSize: 10, color: '#155724', marginTop: 2 }}>
              Based on {activeTracker.total_sobriety_days || 0} sober days × ₹{activeTracker.daily_cost}/day
            </Text>
          </View>
        )}

        {/* Divider */}
        <View style={styles.divider} />

        {/* Footer Info */}
        <View style={styles.footerRow}>
          <View>
            <Text style={styles.footerLabel}>Started</Text>
            <Text style={styles.footerValue}>{activeTracker ? new Date(activeTracker.start_date).toLocaleDateString() : 'Not set'}</Text>
          </View>
          <View>
            <Text style={styles.footerLabel}>Last Relapse</Text>
            <Text style={styles.footerValue}>{getLastRelapseDate()}</Text>
          </View>
          <View>
            <Text style={styles.footerLabel}>Status</Text>
            <Text style={[styles.footerValue, { color: activeTracker?.end_date ? '#6c757d' : (activeTracker?.is_active ? '#28a745' : '#ffc107') }]}>
              {activeTracker?.end_date ? 'Stopped' : (activeTracker?.is_active ? 'Active' : (activeTracker ? 'Paused' : 'None'))}
            </Text>
          </View>
        </View>
      </View>

      {/* Relapse Form */}
      {showRelapseForm && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Record Relapse</Text>
          <Text style={styles.label}>What triggered the relapse?</Text>
          {triggersList.map(t => (
            <Pressable key={t} style={styles.checkboxRow} onPress={() => {
              if (relapseData.triggers.includes(t)) {
                setRelapseData(prev => ({ ...prev, triggers: prev.triggers.filter(x => x !== t) }));
              } else {
                setRelapseData(prev => ({ ...prev, triggers: [...prev.triggers, t] }));
              }
            }}>
              <View style={[styles.checkbox, relapseData.triggers.includes(t) && styles.checkboxChecked]}>
                {relapseData.triggers.includes(t) && <FontAwesome name="check" size={10} color="#FFF" />}
              </View>
              <Text style={styles.checkboxLabel}>{t}</Text>
            </Pressable>
          ))}

          <Text style={[styles.label, { marginTop: 10 }]}>Notes (Optional)</Text>
          <TextInput style={[styles.input, { height: 80 }]} multiline value={relapseData.notes} onChangeText={t => setRelapseData(prev => ({ ...prev, notes: t }))} />

          <View style={styles.controlsRow}>
            <Pressable style={[styles.btn, styles.btnOutline]} onPress={() => setShowRelapseForm(false)}>
              <Text style={styles.btnTextOutline}>Cancel</Text>
            </Pressable>
            <Pressable style={[styles.btn, styles.btnDanger]} onPress={handleRecordRelapse}>
              <Text style={styles.btnTextPrimary}>Record Relapse</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Suggestions Display */}
      {showSuggestions && suggestions.length > 0 && (
        <View style={[styles.card, { borderLeftWidth: 4, borderLeftColor: '#ffc107', backgroundColor: '#fff3cd' }]}>
          <Text style={[styles.cardTitle, { color: '#856404', marginLeft: 0, marginBottom: 12 }]}>Suggestions</Text>
          {suggestions.map((s, i) => (
            <View key={i} style={{ flexDirection: 'row', marginBottom: 8 }}>
              <Text style={{ fontWeight: 'bold', marginRight: 8, color: '#856404' }}>{i + 1}.</Text>
              <Text style={{ color: '#856404', flex: 1 }}>{s}</Text>
            </View>
          ))}
          <Pressable style={[styles.btn, styles.btnSecondary]} onPress={() => setShowSuggestions(false)}>
            <Text style={styles.btnTextSecondary}>Close</Text>
          </Pressable>
        </View>
      )}

      {/* Goals Section */}
      <View style={styles.card}>
        <View style={[styles.cardHeader, { justifyContent: 'space-between' }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <FontAwesome name="trophy" size={18} color="#003366" />
            <Text style={styles.cardTitle}>My Goals</Text>
            <View style={[styles.badge, styles.badgeSecondary, { marginLeft: 8 }]}><Text style={styles.badgeText}>{goals.length}</Text></View>
          </View>
          <Pressable onPress={() => setShowAddGoal(!showAddGoal)}>
            <Text style={{ color: '#0056b3', fontWeight: '600' }}>{showAddGoal ? 'Cancel' : '+ Add Goal'}</Text>
          </Pressable>
        </View>

        {showAddGoal && (
          <View style={styles.addForm}>
            <TextInput placeholder="Goal Description" style={styles.input} value={newGoal.goal_description} onChangeText={t => setNewGoal({ ...newGoal, goal_description: t })} />
            <TextInput placeholder="Target Value" style={styles.input} keyboardType="numeric" value={newGoal.target_value} onChangeText={t => setNewGoal({ ...newGoal, target_value: t })} />
            <Pressable style={[styles.btn, styles.btnPrimary]} onPress={handleAddGoal}>
              <Text style={styles.btnTextPrimary}>Create Goal</Text>
            </Pressable>
          </View>
        )}

        {goals.map(g => (
          <View key={g.id} style={styles.goalItem}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: '600' }}>{g.goal_description}</Text>
              <Text style={{ fontSize: 12, color: '#28a745' }}>{g.target_value} {g.progress_unit}</Text>
            </View>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: `${Math.min((g.current_progress / g.target_value) * 100, 100)}%` }]} />
            </View>
            <Text style={{ fontSize: 10, color: '#666', marginTop: 4 }}>{Math.round((g.current_progress / g.target_value) * 100)}% Complete</Text>
          </View>
        ))}
        {goals.length === 0 && !showAddGoal && <Text style={{ textAlign: 'center', color: '#888', padding: 20 }}>No goals set yet.</Text>}
      </View>

      {/* Tracker History Section */}
      {showHistory && (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <FontAwesome name="history" size={18} color="#003366" />
            <Text style={styles.cardTitle}>Tracker History</Text>
            <View style={[styles.badge, styles.badgeSecondary]}>
              <Text style={styles.badgeText}>{allTrackers.length}</Text>
            </View>
          </View>

          {allTrackers.length > 0 ? (
            <View style={{ marginTop: 12 }}>
              {allTrackers
                .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                .map((tracker, index) => (
                  <View key={tracker.id} style={[styles.historyItem, index > 0 && { marginTop: 12 }]}>
                    {/* Header Row */}
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <View style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: tracker.is_active ? '#28a745' : (tracker.end_date ? '#6c757d' : '#ffc107'),
                          marginRight: 8
                        }} />
                        <Text style={{ fontWeight: 'bold', fontSize: 16, textTransform: 'capitalize' }}>
                          {tracker.addiction_type}
                        </Text>
                      </View>
                      <View style={[
                        styles.badge,
                        tracker.is_active ? styles.badgeSuccess : (tracker.end_date ? styles.badgeSecondary : { backgroundColor: '#ffc107' })
                      ]}>
                        <Text style={styles.badgeText}>
                          {tracker.is_active ? 'Active' : (tracker.end_date ? 'Stopped' : 'Paused')}
                        </Text>
                      </View>
                    </View>

                    {/* Stats Grid */}
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 }}>
                      <View style={{ width: '50%', marginBottom: 8 }}>
                        <Text style={{ fontSize: 12, color: '#6c757d' }}>Started</Text>
                        <Text style={{ fontSize: 14, fontWeight: '600' }}>
                          {new Date(tracker.start_date).toLocaleDateString()}
                        </Text>
                      </View>
                      <View style={{ width: '50%', marginBottom: 8 }}>
                        <Text style={{ fontSize: 12, color: '#6c757d' }}>
                          {tracker.end_date ? 'Ended' : 'Status'}
                        </Text>
                        <Text style={{ fontSize: 14, fontWeight: '600' }}>
                          {tracker.end_date ? new Date(tracker.end_date).toLocaleDateString() : 'Running'}
                        </Text>
                      </View>
                      <View style={{ width: '50%', marginBottom: 8 }}>
                        <Text style={{ fontSize: 12, color: '#6c757d' }}>Best Streak</Text>
                        <Text style={{ fontSize: 14, fontWeight: '600' }}>
                          {tracker.longest_streak_days} days
                        </Text>
                      </View>
                      <View style={{ width: '50%', marginBottom: 8 }}>
                        <Text style={{ fontSize: 12, color: '#6c757d' }}>Relapses</Text>
                        <Text style={{ fontSize: 14, fontWeight: '600' }}>
                          {tracker.relapses_count}
                        </Text>
                      </View>
                      {tracker.daily_cost && tracker.daily_cost > 0 && (
                        <View style={{ width: '50%', marginBottom: 8 }}>
                          <Text style={{ fontSize: 12, color: '#6c757d' }}>Daily Cost</Text>
                          <Text style={{ fontSize: 14, fontWeight: '600' }}>
                            ₹{tracker.daily_cost}
                          </Text>
                        </View>
                      )}
                      {tracker.last_relapse_date && (
                        <View style={{ width: '50%', marginBottom: 8 }}>
                          <Text style={{ fontSize: 12, color: '#6c757d' }}>Last Relapse</Text>
                          <Text style={{ fontSize: 14, fontWeight: '600' }}>
                            {new Date(tracker.last_relapse_date).toLocaleDateString()}
                          </Text>
                        </View>
                      )}
                    </View>

                    {/* Duration */}
                    <View style={{ paddingTop: 8, borderTopWidth: 1, borderTopColor: '#e9ecef' }}>
                      <Text style={{ fontSize: 12, color: '#6c757d' }}>
                        Duration: <Text style={{ fontWeight: '600', color: '#495057' }}>
                          {tracker.end_date
                            ? `${Math.floor((new Date(tracker.end_date).getTime() - new Date(tracker.start_date).getTime()) / (1000 * 60 * 60 * 24))} days`
                            : `${Math.floor((new Date().getTime() - new Date(tracker.start_date).getTime()) / (1000 * 60 * 60 * 24))} days (ongoing)`
                          }
                        </Text>
                      </Text>
                    </View>
                  </View>
                ))}
            </View>
          ) : (
            <View style={{ padding: 20, alignItems: 'center' }}>
              <FontAwesome name="history" size={40} color="#dee2e6" />
              <Text style={{ marginTop: 12, color: '#6c757d', textAlign: 'center' }}>
                No tracker history yet.{"\n"}Start your first tracker to see it here!
              </Text>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  content: { padding: 16, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#003366' },
  historyBtn: { flexDirection: 'row', gap: 6, alignItems: 'center', padding: 8, backgroundColor: '#E9ECEF', borderRadius: 8 },
  historyBtnText: { fontSize: 12, fontWeight: '600', color: '#003366' },

  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2, borderWidth: 1, borderColor: '#dee2e6' },
  dashboardCard: { borderTopWidth: 4, borderTopColor: '#0056b3' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 10 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#003366' },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
  badgeSuccess: { backgroundColor: '#d4edda' },
  badgeSecondary: { backgroundColor: '#e2e3e5' },
  badgeText: { fontSize: 12, fontWeight: '700', color: '#333' },

  dropdownContainer: { marginBottom: 16 },
  trackerTab: { paddingHorizontal: 12, paddingVertical: 6, marginRight: 8, borderRadius: 16, backgroundColor: '#f8f9fa', borderWidth: 1, borderColor: '#dee2e6' },
  trackerTabActive: { backgroundColor: '#003366', borderColor: '#003366' },
  trackerTabText: { fontSize: 12, color: '#495057' },
  trackerTabTextActive: { color: '#FFF' },

  timerBox: { backgroundColor: '#d1e7dd', borderRadius: 8, padding: 20, alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: '#badbcc' },
  timerLabel: { fontSize: 14, color: '#0f5132', marginBottom: 4 },
  timerValue: { fontSize: 32, fontWeight: '700', color: '#0f5132' },

  costBox: { backgroundColor: '#f8f9fa', padding: 12, borderRadius: 8, marginBottom: 16, borderWidth: 1, borderColor: '#e9ecef' },
  costText: { fontSize: 14, color: '#666' },
  costValue: { fontWeight: '700', color: '#003366' },
  costSubText: { fontSize: 12, color: '#888', marginTop: 4 },
  costSubValue: { fontWeight: '700', color: '#28a745' },

  controlsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 6 },
  btnPrimary: { backgroundColor: '#003366' },
  btnSecondary: { backgroundColor: '#e9ecef' },
  btnOutline: { borderWidth: 1, borderColor: '#ced4da', backgroundColor: '#FFF' },
  btnDanger: { backgroundColor: '#dc3545' },
  btnDangerOutline: { borderWidth: 1, borderColor: '#f5c2c7', backgroundColor: '#fff5f5' },

  btnTextPrimary: { color: '#FFF', fontWeight: '600', fontSize: 13 },
  btnTextSecondary: { color: '#495057', fontWeight: '600', fontSize: 13 },
  btnTextOutline: { color: '#495057', fontWeight: '600', fontSize: 13 },
  btnTextDanger: { color: '#dc3545', fontWeight: '600', fontSize: 13 },

  addForm: { marginTop: 10, padding: 16, backgroundColor: '#f8f9fa', borderRadius: 8, borderWidth: 1, borderColor: '#dee2e6' },
  formSectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  label: { fontSize: 14, fontWeight: '500', marginBottom: 6, color: '#212529' },
  input: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#ced4da', borderRadius: 4, padding: 10, marginBottom: 12 },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
  statItem: { width: '25%', alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '700', color: '#212529' },
  statLabel: { fontSize: 10, color: '#6c757d', textAlign: 'center' },

  divider: { height: 1, backgroundColor: '#dee2e6', marginVertical: 16 },

  footerRow: { flexDirection: 'row', justifyContent: 'space-between' },
  footerLabel: { fontSize: 12, color: '#6c757d', marginBottom: 2 },
  footerValue: { fontSize: 14, fontWeight: '500', color: '#212529' },

  checkboxRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  checkbox: { width: 18, height: 18, borderWidth: 1, borderColor: '#adb5bd', borderRadius: 3, marginRight: 10, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' },
  checkboxChecked: { backgroundColor: '#003366', borderColor: '#003366' },
  checkboxLabel: { fontSize: 14, color: '#212529' },

  goalItem: { borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 10, marginBottom: 10 },
  progressBg: { height: 6, backgroundColor: '#e9ecef', borderRadius: 3, marginTop: 6, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#003366' },

  historyItem: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#dee2e6'
  },
});
