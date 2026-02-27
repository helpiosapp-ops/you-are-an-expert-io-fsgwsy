
import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, useColorScheme, Platform, Keyboard, Pressable } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useTheme } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { IconSymbol } from '@/components/IconSymbol';
import { LinearGradient } from 'expo-linear-gradient';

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
  const [inputValue, setInputValue] = useState<string>('');

  useEffect(() => {
    console.log('Loading saved currency preference');
    loadSavedCurrency();
  }, []);

  useEffect(() => {
    if (isSetup && hourlyValue) {
      console.log('Automatically saving result to history');
      const hourly = parseFloat(hourlyValue);
      const perMin = (hourly / 60).toFixed(2);
      saveToHistory(hourlyValue, currency, perMin);
    }
  }, [isSetup, hourlyValue, currency]);

  const loadSavedCurrency = async () => {
    try {
      const savedCurrency = await AsyncStorage.getItem(CURRENCY_KEY);
      
      if (savedCurrency !== null) {
        console.log('Loaded currency:', savedCurrency);
        setCurrency(savedCurrency);
      }
    } catch (error) {
      console.log('Error loading saved currency:', error);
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
      console.log('Saved to history automatically:', newEntry);
    } catch (error) {
      console.log('Error saving to history:', error);
    }
  };

  const saveValue = async () => {
    console.log('User tapped Continue - saving hourly value:', inputValue);
    
    if (!inputValue || inputValue.trim() === '') {
      console.log('Input value is empty, not saving');
      return;
    }

    try {
      await AsyncStorage.setItem(CURRENCY_KEY, currency);
      console.log('Currency saved successfully');
      
      setHourlyValue(inputValue);
      setIsSetup(true);
      console.log('Setup completed successfully');
    } catch (error) {
      console.log('Error saving value:', error);
      setHourlyValue(inputValue);
      setIsSetup(true);
      console.log('Proceeding with setup despite storage error');
    }
  };

  const handleHomePress = () => {
    console.log('Home button tapped - returning to setup page');
    setIsSetup(false);
    setInputValue('');
    setHourlyValue('');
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

  const gradientColors = isDark 
    ? ['#000000', '#1a1a1a'] 
    : ['#2a2a2a', '#0a0a0a'];

  if (!isSetup) {
    return (
      <>
        <Stack.Screen 
          options={{ 
            headerShown: false,
          }} 
        />
        <Pressable onPress={Keyboard.dismiss} style={{ flex: 1 }}>
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientBackground}
          >
            <View style={styles.setupContainer}>
              <View style={styles.setupHeader}>
                <Text style={styles.setupTitle}>
                  Minute Cost
                </Text>
                <Text style={styles.setupSubtitle}>
                  Understand the value of your time
                </Text>
              </View>
              
              <View style={[
                styles.setupCard,
                {
                  backgroundColor: isDark ? 'rgba(28, 28, 30, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                }
              ]}>
                <View style={styles.inputSection}>
                  <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#1A1A1C' }]}>
                    Hourly value
                  </Text>
                  <Text style={[styles.helperText, { color: isDark ? '#A0A0A5' : '#6B6B70' }]}>
                    Enter how much one hour of your time is worth to you.
                  </Text>
                  
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: isDark ? 'rgba(44, 44, 46, 0.6)' : 'rgba(242, 242, 247, 0.8)',
                        color: isDark ? '#FFFFFF' : '#1A1A1C',
                        borderColor: isDark ? 'rgba(212, 175, 55, 0.3)' : 'rgba(192, 192, 192, 0.3)',
                      }
                    ]}
                    value={inputValue}
                    onChangeText={setInputValue}
                    keyboardType="decimal-pad"
                    placeholder="0"
                    placeholderTextColor={isDark ? '#6B6B70' : '#A0A0A5'}
                  />
                </View>

                <View style={styles.inputSection}>
                  <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#1A1A1C' }]}>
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
                                ? (isDark ? '#000000' : '#1a1a1a')
                                : (isDark ? 'rgba(44, 44, 46, 0.6)' : 'rgba(242, 242, 247, 0.8)'),
                              borderColor: isSelected 
                                ? (isDark ? '#D4AF37' : '#C0C0C0')
                                : (isDark ? 'rgba(212, 175, 55, 0.3)' : 'rgba(192, 192, 192, 0.3)'),
                              shadowColor: isSelected ? (isDark ? '#D4AF37' : '#C0C0C0') : 'transparent',
                              shadowOffset: { width: 0, height: 4 },
                              shadowOpacity: isSelected ? 0.3 : 0,
                              shadowRadius: 8,
                              elevation: isSelected ? 4 : 0,
                            }
                          ]}
                          onPress={() => {
                            console.log('Currency selected:', curr);
                            setCurrency(curr);
                          }}
                        >
                          <Text style={[
                            styles.currencyText,
                            { color: isSelected ? (isDark ? '#D4AF37' : '#FFFFFF') : (isDark ? '#FFFFFF' : '#1A1A1C') }
                          ]}>
                            {curr}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                <LinearGradient
                  colors={isDark ? ['#000000', '#1a1a1a'] : ['#1a1a1a', '#000000']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[
                    styles.saveButton,
                    { opacity: inputValue.trim() === '' ? 0.5 : 1 }
                  ]}
                >
                  <TouchableOpacity
                    style={styles.saveButtonInner}
                    onPress={saveValue}
                    disabled={inputValue.trim() === ''}
                  >
                    <Text style={styles.saveButtonText}>
                      Continue
                    </Text>
                  </TouchableOpacity>
                </LinearGradient>
              </View>
            </View>
          </LinearGradient>
        </Pressable>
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
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientBackground}
      >
        <View style={styles.container}>
          <View style={styles.topButtons}>
            <View style={styles.topButtonsLeft}>
              <TouchableOpacity
                style={[
                  styles.iconButton,
                  {
                    backgroundColor: isDark ? 'rgba(28, 28, 30, 0.8)' : 'rgba(255, 255, 255, 0.9)',
                  }
                ]}
                onPress={handleHomePress}
              >
                <IconSymbol
                  ios_icon_name="house.fill"
                  android_material_icon_name="home"
                  size={22}
                  color={isDark ? '#D4AF37' : '#1A1A1C'}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.iconButton,
                  {
                    backgroundColor: isDark ? 'rgba(28, 28, 30, 0.8)' : 'rgba(255, 255, 255, 0.9)',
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
                  color={isDark ? '#D4AF37' : '#1A1A1C'}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.mainContent}>
            <View style={[
              styles.resultCard,
              {
                backgroundColor: isDark ? 'rgba(28, 28, 30, 0.95)' : 'rgba(255, 255, 255, 0.95)',
              }
            ]}>
              <Text style={[styles.topLabel, { color: isDark ? '#A0A0A5' : '#6B6B70' }]}>
                Cost per minute
              </Text>
              
              <View style={styles.valueContainer}>
                <Text style={[styles.currencySymbol, { color: isDark ? '#D4AF37' : '#1a1a1a' }]}>
                  {currency}
                </Text>
                <Text style={[styles.largeValue, { color: isDark ? '#FFFFFF' : '#1A1A1C' }]}>
                  {perMinuteValue}
                </Text>
              </View>
              
              <View style={styles.divider} />
              
              <Text style={[styles.bottomLabel, { color: isDark ? '#A0A0A5' : '#6B6B70' }]}>
                Based on
              </Text>
              <Text style={[styles.hourlyValue, { color: isDark ? '#FFFFFF' : '#1A1A1C' }]}>
                {currency}
                {hourlyDisplayValue}
              </Text>
              <Text style={[styles.perHourText, { color: isDark ? '#6B6B70' : '#A0A0A5' }]}>
                per hour
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </>
  );
}

const styles = StyleSheet.create({
  gradientBackground: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? 48 : 0,
  },
  container: {
    flex: 1,
  },
  setupContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  setupHeader: {
    alignItems: 'center',
    marginBottom: 48,
  },
  setupTitle: {
    fontSize: 42,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: -1,
  },
  setupSubtitle: {
    fontSize: 17,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  setupCard: {
    borderRadius: 24,
    padding: 32,
    maxWidth: 500,
    width: '100%',
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  inputSection: {
    marginBottom: 28,
  },
  label: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  helperText: {
    fontSize: 15,
    marginBottom: 16,
    lineHeight: 22,
    fontWeight: '400',
  },
  input: {
    fontSize: 28,
    fontWeight: '600',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 2,
    textAlign: 'center',
  },
  currencyRow: {
    flexDirection: 'row',
    gap: 12,
  },
  currencyButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
  },
  currencyText: {
    fontSize: 24,
    fontWeight: '700',
  },
  saveButton: {
    borderRadius: 16,
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  saveButtonInner: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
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
  iconButton: {
    padding: 14,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  resultCard: {
    borderRadius: 32,
    padding: 40,
    alignItems: 'center',
    maxWidth: 500,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 32,
    elevation: 12,
  },
  topLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 20,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 32,
  },
  currencySymbol: {
    fontSize: 48,
    fontWeight: '800',
    marginRight: 8,
  },
  largeValue: {
    fontSize: 80,
    fontWeight: '800',
    letterSpacing: -2,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    marginBottom: 24,
  },
  bottomLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  hourlyValue: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 4,
  },
  perHourText: {
    fontSize: 15,
    fontWeight: '500',
  },
});
