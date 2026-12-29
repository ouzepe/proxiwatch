import { Stack } from 'expo-router';

import { colors } from '@/theme';

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="alerte"
        options={{ presentation: 'fullScreenModal', gestureEnabled: false, contentStyle: { backgroundColor: colors.dangerStrong } }}
      />
      <Stack.Screen name="disparitions/[id]" options={{ contentStyle: { backgroundColor: colors.surface } }} />
    </Stack>
  );
}
