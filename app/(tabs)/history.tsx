
import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, useColorScheme, Platform, Modal } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useTheme } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { IconSymbol } from '@/components/IconSymbol';

const HISTORY_KEY = '@minute_cost_history';

interface HistoryEntry {
  hourlyValue: string;
  currency: string;
  perMinute: string;
  timestamp: number;
}

export default function HistoryScreen() {
  const { colors } = useTheme();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);

  useEffect(() => {
    console.log('Loading history');
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const historyJson = await AsyncStorage.getItem(HISTORY_KEY);
      if (historyJson) {
        const historyData: HistoryEntry[] = JSON.parse(historyJson);
        console.log('Loaded history entries:', historyData.length);
        setHistory(historyData);
      } else {
        console.log('No history found');
      }
    } catch (error) {
      console.log('Error loading history:', error);
    }
  };

  const clearHistory = async () => {
    console.log('Clearing history');
    try {
      await AsyncStorage.removeItem(HISTORY_KEY);
      setHistory([]);
      setShowClearConfirm(false);
      console.log('History cleared successfully');
    } catch (error) {
      console.log('Error clearing history:', error);
      setHistory([]);
      setShowClearConfirm(false);
    }
  };

  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) {
      return 'Just now';
    }
    if (diffMins < 60) {
      const minsText = diffMins === 1 ? 'minute' : 'minutes';
      return `${diffMins} ${minsText} ago`;
    }
    if (diffHours < 24) {
      const hoursText = diffHours === 1 ? 'hour' : 'hours';
      return `${diffHours} ${hoursText} ago`;
    }
    if (diffDays < 7) {
      const daysText = diffDays === 1 ? 'day' : 'days';
      return `${diffDays} ${daysText} ago`;
    }
    
    const month = date.toLocaleString('default', { month: 'short' });
    const day = date.getDate();
    const year = date.getFullYear();
    const currentYear = now.getFullYear();
    
    if (year === currentYear) {
      return `${month} ${day}`;
    }
    return `${month} ${day}, ${year}`;
  };

  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${displayHours}:${displayMinutes} ${ampm}`;
  };

  const emptyStateText = 'No saved results yet';
  const emptyStateSubtext = 'Your calculation history will appear here';

  return (
    <>
      <Stack.Screen 
        options={{ 
          headerShown: true,
          title: 'History',
          headerBackTitle: 'Back',
          headerStyle: {
            backgroundColor: isDark ? '#0A0A0B' : '#FAFAFA',
          },
          headerTintColor: isDark ? '#D4AF37' : '#1A1A1C',
        }} 
      />
      <View style={[styles.container, { backgroundColor: isDark ? '#0A0A0B' : '#FAFAFA' }]}>
        {history.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={[
              styles.emptyIconContainer,
              { backgroundColor: isDark ? 'rgba(212, 175, 55, 0.1)' : 'rgba(26, 26, 26, 0.1)' }
            ]}>
              <IconSymbol
                ios_icon_name="clock"
                android_material_icon_name="history"
                size={64}
                color={isDark ? '#D4AF37' : '#1a1a1a'}
              />
            </View>
            <Text style={[styles.emptyStateText, { color: isDark ? '#FFFFFF' : '#1A1A1C' }]}>
              {emptyStateText}
            </Text>
            <Text style={[styles.emptyStateSubtext, { color: isDark ? '#6B6B70' : '#A0A0A5' }]}>
              {emptyStateSubtext}
            </Text>
          </View>
        ) : (
          <>
            <ScrollView 
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
            >
              {history.map((entry, index) => {
                const dateText = formatDate(entry.timestamp);
                const timeText = formatTime(entry.timestamp);
                const currencySymbol = entry.currency;
                const hourlyText = entry.hourlyValue;
                const perMinuteText = entry.perMinute;

                return (
                  <View 
                    key={index}
                    style={[
                      styles.historyCard,
                      {
                        backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
                      }
                    ]}
                  >
                    <View style={styles.cardHeader}>
                      <Text style={[styles.dateText, { color: isDark ? '#FFFFFF' : '#1A1A1C' }]}>
                        {dateText}
                      </Text>
                      <Text style={[styles.timeText, { color: isDark ? '#6B6B70' : '#A0A0A5' }]}>
                        {timeText}
                      </Text>
                    </View>
                    
                    <View style={styles.cardContent}>
                      <View style={styles.resultRow}>
                        <Text style={[styles.resultLabel, { color: isDark ? '#A0A0A5' : '#6B6B70' }]}>
                          Cost per minute
                        </Text>
                        <View style={styles.resultValueContainer}>
                          <Text style={[styles.resultCurrency, { color: isDark ? '#D4AF37' : '#1a1a1a' }]}>
                            {currencySymbol}
                          </Text>
                          <Text style={[styles.resultValue, { color: isDark ? '#FFFFFF' : '#1A1A1C' }]}>
                            {perMinuteText}
                          </Text>
                        </View>
                      </View>
                      
                      <View style={[styles.dividerSmall, { backgroundColor: isDark ? '#2C2C2E' : '#E5E5EA' }]} />
                      
                      <View style={styles.resultRow}>
                        <Text style={[styles.resultLabel, { color: isDark ? '#A0A0A5' : '#6B6B70' }]}>
                          Hourly value
                        </Text>
                        <Text style={[styles.resultSubvalue, { color: isDark ? '#A0A0A5' : '#6B6B70' }]}>
                          {currencySymbol}
                          {hourlyText}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </ScrollView>

            <View style={[
              styles.bottomBar, 
              { 
                backgroundColor: isDark ? '#0A0A0B' : '#FAFAFA',
                borderTopColor: isDark ? '#2C2C2E' : '#E5E5EA',
              }
            ]}>
              <TouchableOpacity
                style={[
                  styles.clearButton,
                  { 
                    backgroundColor: isDark ? 'rgba(255, 59, 48, 0.15)' : 'rgba(255, 59, 48, 0.1)',
                    borderColor: '#FF3B30',
                  }
                ]}
                onPress={() => {
                  console.log('Clear history button tapped');
                  setShowClearConfirm(true);
                }}
              >
                <IconSymbol
                  ios_icon_name="trash.fill"
                  android_material_icon_name="delete"
                  size={20}
                  color="#FF3B30"
                />
                <Text style={[styles.clearButtonText, { color: '#FF3B30' }]}>
                  Clear History
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>

      <Modal
        visible={showClearConfirm}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowClearConfirm(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF' }]}>
            <View style={[
              styles.modalIconContainer,
              { backgroundColor: isDark ? 'rgba(255, 59, 48, 0.15)' : 'rgba(255, 59, 48, 0.1)' }
            ]}>
              <IconSymbol
                ios_icon_name="exclamationmark.triangle.fill"
                android_material_icon_name="warning"
                size={32}
                color="#FF3B30"
              />
            </View>
            
            <Text style={[styles.modalTitle, { color: isDark ? '#FFFFFF' : '#1A1A1C' }]}>
              Clear History?
            </Text>
            <Text style={[styles.modalMessage, { color: isDark ? '#A0A0A5' : '#6B6B70' }]}>
              This will permanently delete all saved calculation results. This action cannot be undone.
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[
                  styles.modalButton, 
                  styles.modalButtonCancel,
                  { 
                    backgroundColor: isDark ? '#2C2C2E' : '#F2F2F7',
                  }
                ]}
                onPress={() => {
                  console.log('Clear history cancelled');
                  setShowClearConfirm(false);
                }}
              >
                <Text style={[styles.modalButtonText, { color: isDark ? '#FFFFFF' : '#1A1A1C' }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={() => {
                  console.log('Clear history confirmed');
                  clearHistory();
                }}
              >
                <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>
                  Clear
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? 48 : 0,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyStateText: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 8,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  emptyStateSubtext: {
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
    fontWeight: '400',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  historyCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  timeText: {
    fontSize: 14,
    fontWeight: '500',
  },
  cardContent: {
    gap: 12,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resultLabel: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  resultValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  resultCurrency: {
    fontSize: 18,
    fontWeight: '700',
    marginRight: 4,
  },
  resultValue: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  resultSubvalue: {
    fontSize: 18,
    fontWeight: '600',
  },
  dividerSmall: {
    height: 1,
    marginVertical: 4,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
    borderTopWidth: 1,
  },
  clearButton: {
    flexDirection: 'row',
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1.5,
    gap: 8,
  },
  clearButtonText: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 12,
    alignItems: 'center',
  },
  modalIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  modalMessage: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 28,
    textAlign: 'center',
    fontWeight: '400',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  modalButtonCancel: {
    borderWidth: 0,
  },
  modalButtonConfirm: {
    backgroundColor: '#FF3B30',
  },
  modalButtonText: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
