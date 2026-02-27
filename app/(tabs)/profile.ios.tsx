
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';

export default function ProfileScreen() {
  // Redirect to home - this app only has one screen
  return <Redirect href="/(tabs)/(home)/" />;
}
