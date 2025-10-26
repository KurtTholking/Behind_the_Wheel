import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Modal, 
  TextInput,
  Image,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

// Storage abstraction for cross-platform support (web + mobile)
const storage = {
  getItem: async (key: string): Promise<string | null> => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      return localStorage.getItem(key);
    } else if (Platform.OS !== 'web') {
      return await AsyncStorage.getItem(key);
    }
    return null;
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      localStorage.setItem(key, value);
    } else if (Platform.OS !== 'web') {
      await AsyncStorage.setItem(key, value);
    }
  },
  removeItem: async (key: string): Promise<void> => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      localStorage.removeItem(key);
    } else if (Platform.OS !== 'web') {
      await AsyncStorage.removeItem(key);
    }
  }
};

interface LogEntry {
  id: string;
  date: string;
  dayHours: number;
  nightHours: number;
}

interface PracticeSession {
  id: number;
  title: string;
  recommendedHours: number;
  entries: LogEntry[];
}

const initialSessions: PracticeSession[] = [
  { id: 1, title: 'Getting Ready, Starting, Placing Vehicle in Motion, and Stopping', recommendedHours: 2, entries: [] },
  { id: 2, title: 'Moving, Stopping, Steering, Knowing Where You Are', recommendedHours: 3, entries: [] },
  { id: 3, title: 'Backing', recommendedHours: 1, entries: [] },
  { id: 4, title: 'Turning, Lane Position, and Visual Skills', recommendedHours: 4, entries: [] },
  { id: 5, title: 'Searching Intended Path of Travel', recommendedHours: 3, entries: [] },
  { id: 6, title: 'Parking', recommendedHours: 1, entries: [] },
  { id: 7, title: 'Turnabouts', recommendedHours: 2, entries: [] },
  { id: 8, title: 'Multiple Lane Roadways', recommendedHours: 4, entries: [] },
  { id: 9, title: 'City Driving', recommendedHours: 5, entries: [] },
  { id: 10, title: 'Expressway/Freeway Driving', recommendedHours: 5, entries: [] },
];

const STORAGE_KEY = 'driving_practice_log_sessions';
const AUTH_STORAGE_KEY = 'driving_practice_log_auth';
const ACCOUNTS_STORAGE_KEY = 'driving_practice_log_accounts';

// Test account
const TEST_ACCOUNT = {
  email: 'john.doe@example.com',
  password: 'Pass1234',
  firstName: 'John',
  lastName: 'Doe',
};

// Migration function to convert old format to new format
const migrateSessions = (sessions: any[]): PracticeSession[] => {
  return sessions.map(session => {
    // If it's already in the new format, return as is
    if (session.entries) {
      return session;
    }
    // Convert old format (dayHours, nightHours) to new format (entries array)
    const entries: LogEntry[] = [];
    if ((session.dayHours > 0 || session.nightHours > 0)) {
      entries.push({
        id: `migrated-${session.id}-${Date.now()}`,
        date: new Date().toISOString(),
        dayHours: session.dayHours || 0,
        nightHours: session.nightHours || 0,
      });
    }
    return {
      id: session.id,
      title: session.title,
      recommendedHours: session.recommendedHours,
      entries,
    };
  });
};

export default function DrivingLogScreen() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loginError, setLoginError] = useState('');
  const [currentUser, setCurrentUser] = useState<{ email: string; firstName: string; lastName: string } | null>(null);
  const [sessions, setSessions] = useState<PracticeSession[]>(initialSessions);
  const [modalVisible, setModalVisible] = useState(false);
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [accountMenuVisible, setAccountMenuVisible] = useState(false);
  const [selectedSession, setSelectedSession] = useState<PracticeSession | null>(null);
  const [dayHoursInput, setDayHoursInput] = useState(0);
  const [nightHoursInput, setNightHoursInput] = useState(0);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load auth state
        const authState = await storage.getItem(AUTH_STORAGE_KEY);
        if (authState === 'true') {
          setIsLoggedIn(true);
        }

        // Load user data
        const userData = await storage.getItem('current_user');
        if (userData) {
          setCurrentUser(JSON.parse(userData));
        }

        // Load sessions
        const savedSessions = await storage.getItem(STORAGE_KEY);
        if (savedSessions) {
          const parsed = JSON.parse(savedSessions);
          setSessions(migrateSessions(parsed));
        }
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsDataLoaded(true);
      }
    };

    loadData();
  }, []);

  // Save sessions whenever they change
  useEffect(() => {
    if (isDataLoaded) {
      storage.setItem(STORAGE_KEY, JSON.stringify(sessions)).catch(error => {
        console.error('Error saving data:', error);
      });
    }
  }, [sessions, isDataLoaded]);

  const getSessionDayHours = (session: PracticeSession) => {
    return session.entries.reduce((sum, entry) => sum + entry.dayHours, 0);
  };

  const getSessionNightHours = (session: PracticeSession) => {
    return session.entries.reduce((sum, entry) => sum + entry.nightHours, 0);
  };

  const getSessionTotalHours = (session: PracticeSession) => {
    return getSessionDayHours(session) + getSessionNightHours(session);
  };

  const getTotalHours = () => {
    return sessions.reduce((sum, session) => sum + getSessionTotalHours(session), 0);
  };

  const getTotalDayHours = () => {
    return sessions.reduce((sum, session) => sum + getSessionDayHours(session), 0);
  };

  const getTotalNightHours = () => {
    return sessions.reduce((sum, session) => sum + getSessionNightHours(session), 0);
  };

  const handleLogPress = (session: PracticeSession) => {
    setSelectedSession(session);
    setDayHoursInput(0);
    setNightHoursInput(0);
    setModalVisible(true);
  };

  const adjustHours = (type: 'day' | 'night', increment: boolean) => {
    const change = increment ? 0.25 : -0.25;
    if (type === 'day') {
      setDayHoursInput(prev => Math.max(0, prev + change));
    } else {
      setNightHoursInput(prev => Math.max(0, prev + change));
    }
  };

  const handleSaveLog = () => {
    if (selectedSession && (dayHoursInput > 0 || nightHoursInput > 0)) {
      const newEntry: LogEntry = {
        id: `entry-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        date: new Date().toISOString(),
        dayHours: dayHoursInput,
        nightHours: nightHoursInput,
      };
      
      setSessions(prevSessions =>
        prevSessions.map(session =>
          session.id === selectedSession.id
            ? {
                ...session,
                entries: [...session.entries, newEntry],
              }
            : session
        )
      );
    }
    setModalVisible(false);
  };

  const handleViewHistory = (session: PracticeSession) => {
    setSelectedSession(session);
    setHistoryModalVisible(true);
  };

  const handleLogin = async () => {
    if (isSignUpMode) {
      // Sign-up mode validation
      if (!firstName.trim() || !lastName.trim() || !email.trim() || !password.trim()) {
        setLoginError('Please fill in all fields');
        return;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        setLoginError('Please enter a valid email address');
        return;
      }

      // Store user data
      const userData = {
        email: email.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      };
      await storage.setItem('current_user', JSON.stringify(userData));
      await storage.setItem(AUTH_STORAGE_KEY, 'true');

      setCurrentUser({
        email: email.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });
      setIsLoggedIn(true);
      setLoginError('');
    } else {
      // Login mode validation
      if (!email.trim() || !password.trim()) {
        setLoginError('Please enter both email and password');
        return;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        setLoginError('Please enter a valid email address');
        return;
      }

      // Check against test account
      if (email.trim() === TEST_ACCOUNT.email && password === TEST_ACCOUNT.password) {
        const userData = {
          email: TEST_ACCOUNT.email,
          firstName: TEST_ACCOUNT.firstName,
          lastName: TEST_ACCOUNT.lastName,
        };
        await storage.setItem('current_user', JSON.stringify(userData));
        await storage.setItem(AUTH_STORAGE_KEY, 'true');

        setCurrentUser({
          email: TEST_ACCOUNT.email,
          firstName: TEST_ACCOUNT.firstName,
          lastName: TEST_ACCOUNT.lastName,
        });
        setIsLoggedIn(true);
        setLoginError('');
      } else {
        setLoginError('Invalid email or password');
      }
    }
  };

  const handleSocialLogin = (provider: 'apple' | 'google') => {
    alert(`${provider === 'apple' ? 'Apple' : 'Google'} login requires OAuth configuration. This is a demo interface.`);
  };

  const handleLogout = async () => {
    await storage.removeItem(AUTH_STORAGE_KEY);
    await storage.removeItem('current_user');
    setIsLoggedIn(false);
    setEmail('');
    setPassword('');
    setFirstName('');
    setLastName('');
    setCurrentUser(null);
    setAccountMenuVisible(false);
  };

  const handleSettings = () => {
    setAccountMenuVisible(false);
    alert('Settings functionality coming soon!');
  };

  const formatHours = (hours: number) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    if (h === 0 && m === 0) return '0 min';
    if (h === 0) return `${m} min`;
    if (m === 0) return `${h} hr`;
    return `${h} hr ${m} min`;
  };

  const CircularProgress = ({ hours, label, color, size = 100 }: { hours: number; label: string; color: string; size?: number }) => (
    <View style={styles.circularProgress}>
      <View style={[styles.circle, { borderColor: color, width: size, height: size, borderRadius: size / 2 }]}>
        <Text style={[styles.hoursText, { color, fontSize: size * 0.28 }]}>{hours.toFixed(1)}</Text>
      </View>
      <Text style={styles.hoursLabel}>{label}</Text>
    </View>
  );

  if (!isLoggedIn) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loginContainer}>
          <View style={styles.loginCard}>
            <Image 
              source={require('@/assets/images/btw-logo.jpg')} 
              style={styles.loginLogo}
            />
            <Text style={styles.loginTitle}>Behind the Wheel Practice Log</Text>
            <Text style={styles.loginSubtitle}>
              {isSignUpMode ? 'Create your account' : 'Please log in to continue'}
            </Text>
            
            {isSignUpMode && (
              <>
                <View style={styles.inputContainer}>
                  <Ionicons name="person-outline" size={20} color="#6b7280" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="First Name"
                    value={firstName}
                    onChangeText={setFirstName}
                    autoCapitalize="words"
                  />
                </View>
                
                <View style={styles.inputContainer}>
                  <Ionicons name="person-outline" size={20} color="#6b7280" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Last Name"
                    value={lastName}
                    onChangeText={setLastName}
                    autoCapitalize="words"
                  />
                </View>
              </>
            )}
            
            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color="#6b7280" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>
            
            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="#6b7280" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>
            
            {loginError ? (
              <Text style={styles.errorText}>{loginError}</Text>
            ) : null}
            
            <TouchableOpacity 
              style={styles.loginButton}
              onPress={handleLogin}
            >
              <Text style={styles.loginButtonText}>
                {isSignUpMode ? 'Sign Up' : 'Log In'}
              </Text>
            </TouchableOpacity>

            <View style={styles.dividerContainer}>
              <View style={styles.divider} />
              <Text style={styles.dividerText}>or continue with</Text>
              <View style={styles.divider} />
            </View>

            <View style={styles.socialButtonsContainer}>
              <TouchableOpacity 
                style={styles.socialButton}
                onPress={() => handleSocialLogin('apple')}
              >
                <Ionicons name="logo-apple" size={24} color="#000" />
                <Text style={styles.socialButtonText}>Apple</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.socialButton}
                onPress={() => handleSocialLogin('google')}
              >
                <Ionicons name="logo-google" size={24} color="#DB4437" />
                <Text style={styles.socialButtonText}>Google</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.switchModeContainer}>
              <Text style={styles.switchModeText}>
                {isSignUpMode ? 'Already have an account?' : "Don't have an account?"}
              </Text>
              <TouchableOpacity onPress={() => {
                setIsSignUpMode(!isSignUpMode);
                setLoginError('');
              }}>
                <Text style={styles.switchModeLink}>
                  {isSignUpMode ? 'Log In' : 'Sign Up'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Image 
              source={require('@/assets/images/btw-logo.jpg')} 
              style={styles.logo}
            />
            <Text style={styles.headerTitle}>Behind the Wheel Practice Log</Text>
          </View>
          <View style={styles.accountMenuContainer}>
            <TouchableOpacity 
              style={styles.userIcon} 
              onPress={() => setAccountMenuVisible(!accountMenuVisible)}
            >
              <Ionicons name="person-circle-outline" size={32} color="white" />
            </TouchableOpacity>
            
            {accountMenuVisible && (
              <View style={styles.accountMenu}>
                <View style={styles.accountMenuHeader}>
                  <Ionicons name="person-circle" size={40} color="#2563eb" />
                  {currentUser && (
                    <Text style={styles.accountMenuName}>
                      {currentUser.firstName} {currentUser.lastName}
                    </Text>
                  )}
                  <Text style={styles.accountMenuEmail}>{currentUser?.email || email}</Text>
                </View>
                
                <View style={styles.accountMenuDivider} />
                
                <TouchableOpacity 
                  style={styles.accountMenuItem}
                  onPress={handleSettings}
                >
                  <Ionicons name="settings-outline" size={20} color="#374151" />
                  <Text style={styles.accountMenuItemText}>Settings</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.accountMenuItem}
                  onPress={handleLogout}
                >
                  <Ionicons name="log-out-outline" size={20} color="#dc2626" />
                  <Text style={[styles.accountMenuItemText, { color: '#dc2626' }]}>Logout</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Progress Overview */}
        <View style={styles.progressCard}>
          <Text style={styles.sectionTitle}>Progress Overview</Text>
          <View style={styles.progressContainer}>
            <CircularProgress 
              hours={getTotalHours()} 
              label="TOTAL HOURS" 
              color="#2563eb"
              size={150}
            />
          </View>
          <View style={styles.progressRow}>
            <CircularProgress 
              hours={getTotalDayHours()} 
              label="DAY HOURS" 
              color="#f59e0b" 
            />
            <CircularProgress 
              hours={getTotalNightHours()} 
              label="NIGHT HOURS" 
              color="#2563eb" 
            />
          </View>
        </View>

        {/* Practice Sessions */}
        <View style={styles.sessionsContainer}>
          <Text style={styles.sectionTitle}>Practice Sessions</Text>
          {sessions.map(session => {
            const totalSessionHours = getSessionTotalHours(session);
            return (
              <View key={session.id} style={styles.sessionCard}>
                <TouchableOpacity 
                  style={styles.sessionContent}
                  onPress={() => handleViewHistory(session)}
                >
                  <View>
                    <Text style={styles.sessionTitle}>{session.title}</Text>
                    <Text style={styles.sessionProgress}>
                      {totalSessionHours.toFixed(1)} / {session.recommendedHours} hrs recommended
                    </Text>
                    <Text style={styles.entriesCount}>
                      {session.entries.length} {session.entries.length === 1 ? 'entry' : 'entries'}
                    </Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.logButton}
                  onPress={() => handleLogPress(session)}
                >
                  <Ionicons name="add" size={20} color="white" />
                  <Text style={styles.logButtonText}>Log</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        {/* Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Summary</Text>
          <Text style={styles.summaryText}>
            Total: {getTotalHours().toFixed(1)} / 30 hours
          </Text>
          <Text style={styles.summaryText}>
            Night hours: {getTotalNightHours().toFixed(1)} / 10 hours required
          </Text>
          {getTotalHours() >= 30 && getTotalNightHours() >= 10 && (
            <View style={styles.completeBadge}>
              <Ionicons name="checkmark-circle" size={24} color="#10b981" />
              <Text style={styles.completeText}>Ready for Provisional License!</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Log Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log Practice Hours</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color="#666" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalSessionTitle}>{selectedSession?.title}</Text>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Daytime Hours</Text>
              <View style={styles.timePickerContainer}>
                <TouchableOpacity 
                  style={styles.timeButton}
                  onPress={() => adjustHours('day', false)}
                  disabled={dayHoursInput === 0}
                >
                  <Ionicons name="remove-circle" size={36} color={dayHoursInput === 0 ? '#d1d5db' : '#2563eb'} />
                </TouchableOpacity>
                <View style={styles.timeDisplay}>
                  <Text style={styles.timeValue}>{formatHours(dayHoursInput)}</Text>
                </View>
                <TouchableOpacity 
                  style={styles.timeButton}
                  onPress={() => adjustHours('day', true)}
                >
                  <Ionicons name="add-circle" size={36} color="#2563eb" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Nighttime Hours</Text>
              <View style={styles.timePickerContainer}>
                <TouchableOpacity 
                  style={styles.timeButton}
                  onPress={() => adjustHours('night', false)}
                  disabled={nightHoursInput === 0}
                >
                  <Ionicons name="remove-circle" size={36} color={nightHoursInput === 0 ? '#d1d5db' : '#2563eb'} />
                </TouchableOpacity>
                <View style={styles.timeDisplay}>
                  <Text style={styles.timeValue}>{formatHours(nightHoursInput)}</Text>
                </View>
                <TouchableOpacity 
                  style={styles.timeButton}
                  onPress={() => adjustHours('night', true)}
                >
                  <Ionicons name="add-circle" size={36} color="#2563eb" />
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.noteText}>
              Note: Only 1 hour per day counts toward the 30-hour requirement
            </Text>

            <TouchableOpacity 
              style={styles.saveButton}
              onPress={handleSaveLog}
            >
              <Text style={styles.saveButtonText}>Save Log Entry</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* History Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={historyModalVisible}
        onRequestClose={() => setHistoryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Practice History</Text>
              <TouchableOpacity onPress={() => setHistoryModalVisible(false)}>
                <Ionicons name="close" size={28} color="#666" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalSessionTitle}>{selectedSession?.title}</Text>
            
            {selectedSession && selectedSession.entries.length > 0 ? (
              <ScrollView style={styles.historyList}>
                {[...selectedSession.entries].reverse().map((entry) => {
                  const entryDate = new Date(entry.date);
                  const dateStr = entryDate.toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric', 
                    year: 'numeric' 
                  });
                  const timeStr = entryDate.toLocaleTimeString('en-US', { 
                    hour: 'numeric', 
                    minute: '2-digit' 
                  });
                  
                  return (
                    <View key={entry.id} style={styles.historyEntry}>
                      <View style={styles.historyDateContainer}>
                        <Text style={styles.historyDate}>{dateStr}</Text>
                        <Text style={styles.historyTime}>{timeStr}</Text>
                      </View>
                      <View style={styles.historyHours}>
                        {entry.dayHours > 0 && (
                          <View style={styles.historyHourBadge}>
                            <Ionicons name="sunny" size={16} color="#f59e0b" />
                            <Text style={styles.historyHourText}>
                              {formatHours(entry.dayHours)} day
                            </Text>
                          </View>
                        )}
                        {entry.nightHours > 0 && (
                          <View style={styles.historyHourBadge}>
                            <Ionicons name="moon" size={16} color="#2563eb" />
                            <Text style={styles.historyHourText}>
                              {formatHours(entry.nightHours)} night
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="document-outline" size={48} color="#d1d5db" />
                <Text style={styles.emptyStateText}>No entries yet</Text>
                <Text style={styles.emptyStateSubtext}>
                  Tap the "Log" button to add your first practice session
                </Text>
              </View>
            )}
            
            {selectedSession && selectedSession.entries.length > 0 && (
              <View style={styles.historySummary}>
                <Text style={styles.historySummaryText}>
                  Total: {formatHours(getSessionTotalHours(selectedSession))}
                </Text>
                <Text style={styles.historySummaryText}>
                  Day: {formatHours(getSessionDayHours(selectedSession))} • Night: {formatHours(getSessionNightHours(selectedSession))}
                </Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#0066FF',
    paddingVertical: 24,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 1000,
    position: 'relative',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
  },
  userIcon: {
    padding: 4,
  },
  progressCard: {
    backgroundColor: 'white',
    margin: 16,
    padding: 24,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2563eb',
    marginBottom: 24,
    textAlign: 'center',
  },
  progressContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  circularProgress: {
    alignItems: 'center',
  },
  circle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  hoursText: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  hoursLabel: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  sessionsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  sessionCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  sessionContent: {
    flex: 1,
    marginRight: 12,
  },
  sessionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2563eb',
    marginBottom: 6,
  },
  sessionProgress: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 4,
  },
  entriesCount: {
    fontSize: 12,
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  logButton: {
    backgroundColor: '#2563eb',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    gap: 4,
  },
  logButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  summaryCard: {
    backgroundColor: 'white',
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  summaryText: {
    fontSize: 15,
    color: '#4b5563',
    marginBottom: 6,
  },
  completeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    padding: 12,
    backgroundColor: '#d1fae5',
    borderRadius: 8,
  },
  completeText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#10b981',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
  },
  modalSessionTitle: {
    fontSize: 15,
    color: '#2563eb',
    marginBottom: 24,
    fontWeight: '500',
  },
  inputContainer: {
    marginBottom: 20,
    width: '100%',
    position: 'relative',
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  timePickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 12,
  },
  timeButton: {
    padding: 8,
  },
  timeDisplay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  timeValue: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1f2937',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    paddingLeft: 44,
    fontSize: 16,
    color: '#1f2937',
    width: '100%',
  },
  noteText: {
    fontSize: 13,
    color: '#6b7280',
    fontStyle: 'italic',
    marginBottom: 24,
  },
  saveButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  loginContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f3f4f6',
  },
  loginCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 32,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    alignItems: 'center',
  },
  loginLogo: {
    width: 80,
    height: 80,
    borderRadius: 16,
    marginBottom: 24,
  },
  loginTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2563eb',
    textAlign: 'center',
    marginBottom: 8,
  },
  loginSubtitle: {
    fontSize: 15,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 32,
  },
  inputIcon: {
    position: 'absolute',
    left: 12,
    top: 12,
    zIndex: 1,
  },
  loginButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    width: '100%',
    marginTop: 8,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    color: '#dc2626',
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },
  historyList: {
    maxHeight: 400,
  },
  historyEntry: {
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb',
  },
  historyDateContainer: {
    marginBottom: 8,
  },
  historyDate: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  historyTime: {
    fontSize: 13,
    color: '#6b7280',
  },
  historyHours: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  historyHourBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'white',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  historyHourText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#374151',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  historySummary: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  historySummaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
    marginBottom: 4,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
    width: '100%',
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#e5e7eb',
  },
  dividerText: {
    paddingHorizontal: 16,
    fontSize: 13,
    color: '#9ca3af',
  },
  socialButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginBottom: 24,
  },
  socialButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: 'white',
  },
  socialButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#374151',
  },
  switchModeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  switchModeText: {
    fontSize: 14,
    color: '#6b7280',
  },
  switchModeLink: {
    fontSize: 14,
    color: '#2563eb',
    fontWeight: '600',
  },
  accountMenuContainer: {
    position: 'relative',
    zIndex: 1001,
  },
  accountMenu: {
    position: 'absolute',
    top: 45,
    right: 0,
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    minWidth: 240,
    zIndex: 1002,
  },
  accountMenuHeader: {
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  accountMenuName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    textAlign: 'center',
  },
  accountMenuEmail: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6b7280',
    textAlign: 'center',
  },
  accountMenuDivider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 8,
  },
  accountMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  accountMenuItemText: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '500',
  },
});
