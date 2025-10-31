import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import DashboardScreen from './screens/DashboardScreen';

const Stack = createNativeStackNavigator();

/**
 * AUTO-CLEAR MODE:
 * This App.js clears username and entries on every app start (every run),
 * forcing the app to show the Login screen and removing all saved history.
 *
 * If you later want a toggle instead of always clearing, tell me and I'll add it.
 */

export default function App() {
  const [initialRoute, setInitialRoute] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        // Clear saved username and entries every run
        await AsyncStorage.removeItem('@vibe_entries');
        await AsyncStorage.removeItem('@vibe_username');
      } catch (e) {
        // ignore errors while clearing
        console.warn('Clear on start failed:', e);
      } finally {
        if (mounted) setInitialRoute('Login');
      }
    })();
    return () => (mounted = false);
  }, []);

  if (!initialRoute) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={initialRoute}>
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Welcome' }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Mood Journal' }} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Dashboard' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}