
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
    } catch (error) {
      console.log('Error clearing history:', error);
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
      return `${daysDays} ${daysText} ago`;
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
        }} 
      />
      <View style={[styles.container, { backgroundColor: isDark ? '#000000' : '#FFFFFF' }]}>
        {history.length === 0 ? (
          <View style={styles.emptyState}>
            <IconSymbol
              ios_icon_name="clock"
              android_material_icon_name="history"
              size={64}
              color={isDark ? '#38383A' : '#C6C6C8'}
            />
            <Text style={[styles.emptyStateText, { color: isDark ? '#98989D' : '#8E8E93' }]}>
              {emptyStateText}
            </Text>
            <Text style={[styles.emptyStateSubtext, { color: isDark ? '#636366' : '#AEAEB2' }]}>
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
                        backgroundColor: isDark ? '#1C1C1E' : '#F2F2F7',
                        borderColor: isDark ? '#38383A' : '#C6C6C8',
                      }
                    ]}
                  >
                    <View style={styles.cardHeader}>
                      <Text style={[styles.dateText, { color: isDark ? '#98989D' : '#8E8E93' }]}>
                        {dateText}
                      </Text>
                      <Text style={[styles.timeText, { color: isDark ? '#636366' : '#AEAEB2' }]}>
                        {timeText}
                      </Text>
                    </View>
                    
                    <View style={styles.cardContent}>
                      <View style={styles.resultRow}>
                        <Text style={[styles.resultLabel, { color: isDark ? '#98989D' : '#8E8E93' }]}>
                          Cost per minute
                        </Text>
                        <Text style={[styles.resultValue, { color: isDark ? '#FFFFFF' : '#000000' }]}>
                          {currencySymbol}
                          {perMinuteText}
                        </Text>
                      </View>
                      
                      <View style={styles.resultRow}>
                        <Text style={[styles.resultLabel, { color: isDark ? '#98989D' : '#8E8E93' }]}>
                          Hourly value
                        </Text>
                        <Text style={[styles.resultSubvalue, { color: isDark ? '#98989D' : '#8E8E93' }]}>
                          {currencySymbol}
                          {hourlyText}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </ScrollView>

            <View style={[styles.bottomBar, { backgroundColor: isDark ? '#000000' : '#FFFFFF' }]}>
              <TouchableOpacity
                style={styles.clearButton}
                onPress={() => {
                  console.log('Clear history button tapped');
                  setShowClearConfirm(true);
                }}
              >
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
            <Text style={[styles.modalTitle, { color: isDark ? '#FFFFFF' : '#000000' }]}>
              Clear History?
            </Text>
            <Text style={[styles.modalMessage, { color: isDark ? '#98989D' : '#8E8E93' }]}>
              This will permanently delete all saved calculation results.
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => {
                  console.log('Clear history cancelled');
                  setShowClearConfirm(false);
                }}
              >
                <Text style={[styles.modalButtonText, { color: '#007AFF' }]}>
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
                <Text style={[styles.modalButtonText, { color: '#FF3B30' }]}>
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
  emptyStateText: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 24,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 15,
    marginTop: 8,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  historyCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dateText: {
    fontSize: 15,
    fontWeight: '600',
  },
  timeText: {
    fontSize: 13,
  },
  cardContent: {
    gap: 8,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resultLabel: {
    fontSize: 15,
  },
  resultValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  resultSubvalue: {
    fontSize: 17,
    fontWeight: '600',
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
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
  },
  clearButton: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 17,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 14,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 24,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalButtonCancel: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  modalButtonConfirm: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  modalButtonText: {
    fontSize: 17,
    fontWeight: '600',
  },
});
