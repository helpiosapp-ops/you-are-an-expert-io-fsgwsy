
import React from 'react';
import { Stack } from 'expo-router';

export default function TabLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'default',
      }}
    >
      <Stack.Screen key="home" name="(home)" />
      <Stack.Screen key="history" name="history" />
    </Stack>
  );
}
