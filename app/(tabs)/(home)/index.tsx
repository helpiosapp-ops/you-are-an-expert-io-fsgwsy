
import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, useColorScheme, Platform, Modal } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useTheme } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { IconSymbol } from '@/components/IconSymbol';

const STORAGE_KEY = '@minute_cost_hourly_value';
const CURRENCY_KEY = '@minute_cost_currency';
const HISTORY_KEY = '@minute_cost_history';

interface HistoryEntry {
  hourlyValue: string;
  currency: string;
  perMinute: string;
  timestamp: number;
}

export default function HomeScreen() {
  const { colors } = useTheme();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();

  const [hourlyValue, setHourlyValue] = useState<string>('');
  const [currency, setCurrency] = useState<string>('€');
  const [isSetup, setIsSetup] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [inputValue, setInputValue] = useState<string>('');
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);

  useEffect(() => {
    console.log('Loading saved hourly value and currency');
    loadSavedData();
  }, []);

  const loadSavedData = async () => {
    try {
      const savedValue = await AsyncStorage.getItem(STORAGE_KEY);
      const savedCurrency = await AsyncStorage.getItem(CURRENCY_KEY);
      
      if (savedValue !== null) {
        console.log('Loaded hourly value:', savedValue);
        setHourlyValue(savedValue);
        setInputValue(savedValue);
        setIsSetup(true);
      }
      
      if (savedCurrency !== null) {
        console.log('Loaded currency:', savedCurrency);
        setCurrency(savedCurrency);
      }
    } catch (error) {
      console.log('Error loading saved data:', error);
    }
  };

  const saveToHistory = async (hourly: string, curr: string, perMin: string) => {
    try {
      const historyJson = await AsyncStorage.getItem(HISTORY_KEY);
      const history: HistoryEntry[] = historyJson ? JSON.parse(historyJson) : [];
      
      const newEntry: HistoryEntry = {
        hourlyValue: hourly,
        currency: curr,
        perMinute: perMin,
        timestamp: Date.now(),
      };
      
      history.unshift(newEntry);
      
      const limitedHistory = history.slice(0, 50);
      
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(limitedHistory));
      console.log('Saved to history:', newEntry);
    } catch (error) {
      console.log('Error saving to history:', error);
    }
  };

  const saveValue = async () => {
    console.log('Saving hourly value:', inputValue);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, inputValue);
      await AsyncStorage.setItem(CURRENCY_KEY, currency);
      
      const hourly = parseFloat(inputValue);
      const perMin = (hourly / 60).toFixed(2);
      await saveToHistory(inputValue, currency, perMin);
      
      setHourlyValue(inputValue);
      setIsSetup(true);
      setShowSettings(false);
    } catch (error) {
      console.log('Error saving value:', error);
    }
  };

  const clearAllData = async () => {
    console.log('Clearing all data');
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      await AsyncStorage.removeItem(CURRENCY_KEY);
      setHourlyValue('');
      setInputValue('');
      setCurrency('€');
      setIsSetup(false);
      setShowSettings(false);
      setShowClearConfirm(false);
    } catch (error) {
      console.log('Error clearing data:', error);
    }
  };

  const handleHomePress = () => {
    console.log('Home button tapped - closing settings and returning to main view');
    setShowSettings(false);
    setInputValue(hourlyValue);
  };

  const calculatePerMinute = (): string => {
    const hourly = parseFloat(hourlyValue);
    if (isNaN(hourly) || hourly <= 0) {
      return '0.00';
    }
    const perMinute = hourly / 60;
    return perMinute.toFixed(2);
  };

  const perMinuteValue = calculatePerMinute();
  const hourlyDisplayValue = hourlyValue || '0';

  if (!isSetup || showSettings) {
    return (
      <>
        <Stack.Screen 
          options={{ 
            headerShown: false,
          }} 
        />
        <View style={[styles.container, { backgroundColor: isDark ? '#000000' : '#FFFFFF' }]}>
          {isSetup && (
            <View style={styles.topButtons}>
              <TouchableOpacity
                style={[
                  styles.iconButton,
                  {
                    backgroundColor: isDark ? '#1C1C1E' : '#F2F2F7',
                  }
                ]}
                onPress={handleHomePress}
              >
                <IconSymbol
                  ios_icon_name="house.fill"
                  android_material_icon_name="home"
                  size={22}
                  color={isDark ? '#FFFFFF' : '#000000'}
                />
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.setupContent}>
            <Text style={[styles.setupTitle, { color: isDark ? '#FFFFFF' : '#000000' }]}>
              {isSetup ? 'Settings' : 'Setup'}
            </Text>
            
            <View style={styles.inputSection}>
              <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#000000' }]}>
                Hourly value
              </Text>
              <Text style={[styles.helperText, { color: isDark ? '#98989D' : '#8E8E93' }]}>
                Enter how much one hour of your time is worth to you.
              </Text>
              
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: isDark ? '#1C1C1E' : '#F2F2F7',
                    color: isDark ? '#FFFFFF' : '#000000',
                    borderColor: isDark ? '#38383A' : '#C6C6C8',
                  }
                ]}
                value={inputValue}
                onChangeText={setInputValue}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={isDark ? '#98989D' : '#8E8E93'}
                autoFocus={!isSetup}
              />
            </View>

            <View style={styles.inputSection}>
              <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#000000' }]}>
                Currency
              </Text>
              
              <View style={styles.currencyRow}>
                {['€', '$', '£', '¥'].map((curr) => {
                  const isSelected = currency === curr;
                  return (
                    <TouchableOpacity
                      key={curr}
                      style={[
                        styles.currencyButton,
                        {
                          backgroundColor: isSelected 
                            ? '#007AFF' 
                            : (isDark ? '#1C1C1E' : '#F2F2F7'),
                          borderColor: isSelected 
                            ? '#007AFF' 
                            : (isDark ? '#38383A' : '#C6C6C8'),
                        }
                      ]}
                      onPress={() => {
                        console.log('Currency selected:', curr);
                        setCurrency(curr);
                      }}
                    >
                      <Text style={[
                        styles.currencyText,
                        { color: isSelected ? '#FFFFFF' : (isDark ? '#FFFFFF' : '#000000') }
                      ]}>
                        {curr}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.saveButton,
                { opacity: inputValue.trim() === '' ? 0.5 : 1 }
              ]}
              onPress={saveValue}
              disabled={inputValue.trim() === ''}
            >
              <Text style={styles.saveButtonText}>
                {isSetup ? 'Save' : 'Continue'}
              </Text>
            </TouchableOpacity>

            {isSetup && (
              <>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => {
                    console.log('Settings cancelled');
                    setShowSettings(false);
                    setInputValue(hourlyValue);
                  }}
                >
                  <Text style={[styles.cancelButtonText, { color: '#007AFF' }]}>
                    Cancel
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.clearButton}
                  onPress={() => {
                    console.log('Clear data button tapped');
                    setShowClearConfirm(true);
                  }}
                >
                  <Text style={[styles.clearButtonText, { color: '#FF3B30' }]}>
                    Clear All Data
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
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
                Clear All Data?
              </Text>
              <Text style={[styles.modalMessage, { color: isDark ? '#98989D' : '#8E8E93' }]}>
                This will reset the app and remove your hourly value and currency settings.
              </Text>
              
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonCancel]}
                  onPress={() => {
                    console.log('Clear cancelled');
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
                    console.log('Clear confirmed');
                    clearAllData();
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

  return (
    <>
      <Stack.Screen 
        options={{ 
          headerShown: false,
        }} 
      />
      <View style={[styles.container, { backgroundColor: isDark ? '#000000' : '#FFFFFF' }]}>
        <View style={styles.topButtons}>
          <View style={styles.topButtonsLeft}>
            <TouchableOpacity
              style={[
                styles.iconButton,
                {
                  backgroundColor: isDark ? '#1C1C1E' : '#F2F2F7',
                }
              ]}
              onPress={() => {
                console.log('History button tapped');
                router.push('/(tabs)/history');
              }}
            >
              <IconSymbol
                ios_icon_name="clock.fill"
                android_material_icon_name="history"
                size={22}
                color={isDark ? '#FFFFFF' : '#000000'}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.topButtonsRight}>
            <TouchableOpacity
              style={[
                styles.iconButton,
                {
                  backgroundColor: isDark ? '#1C1C1E' : '#F2F2F7',
                }
              ]}
              onPress={() => {
                console.log('Settings button tapped');
                setShowSettings(true);
              }}
            >
              <IconSymbol
                ios_icon_name="gear"
                android_material_icon_name="settings"
                size={22}
                color={isDark ? '#FFFFFF' : '#000000'}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.mainContent}>
          <Text style={[styles.topLabel, { color: isDark ? '#98989D' : '#8E8E93' }]}>
            Cost per minute
          </Text>
          
          <Text style={[styles.largeValue, { color: isDark ? '#FFFFFF' : '#000000' }]}>
            {currency}
            {perMinuteValue}
          </Text>
          
          <Text style={[styles.bottomLabel, { color: isDark ? '#98989D' : '#8E8E93' }]}>
            Based on {currency}
            {hourlyDisplayValue} per hour
          </Text>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? 48 : 0,
  },
  setupContent: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
    maxWidth: 500,
    width: '100%',
    alignSelf: 'center',
  },
  setupTitle: {
    fontSize: 34,
    fontWeight: '700',
    marginBottom: 40,
    textAlign: 'center',
  },
  inputSection: {
    marginBottom: 32,
  },
  label: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 8,
  },
  helperText: {
    fontSize: 15,
    marginBottom: 12,
    lineHeight: 20,
  },
  input: {
    fontSize: 17,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
  },
  currencyRow: {
    flexDirection: 'row',
    gap: 12,
  },
  currencyButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  currencyText: {
    fontSize: 20,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  cancelButton: {
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelButtonText: {
    fontSize: 17,
    fontWeight: '600',
  },
  clearButton: {
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  clearButtonText: {
    fontSize: 17,
    fontWeight: '600',
  },
  topButtons: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 60,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  topButtonsLeft: {
    flexDirection: 'row',
    gap: 12,
  },
  topButtonsRight: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    padding: 12,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  topLabel: {
    fontSize: 17,
    marginBottom: 16,
  },
  largeValue: {
    fontSize: 72,
    fontWeight: '700',
    marginBottom: 16,
  },
  bottomLabel: {
    fontSize: 17,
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
