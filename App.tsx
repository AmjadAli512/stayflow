// App.tsx
import 'react-native-get-random-values';
import React, { useEffect, useState, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { initDatabase, db } from './src/database/db';
import AppNavigator from './src/navigation/AppNavigator';
import { addRoom } from './src/database/queries';

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Animation Values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

    const setupApp = () => {
    setError(null);
    setIsReady(false);
    try {
      initDatabase();

      // 1. ALWAYS ensure a default hotel exists (Required for Release APK)
      const existingHotel = db.getFirstSync("SELECT id FROM hotels WHERE id = 'hotel1'");
      if (!existingHotel) {
        db.runSync("INSERT INTO hotels (id, name, address) VALUES ('hotel1', 'My Hotel', 'Update in Settings')");
      }

      // 2. Only seed dummy rooms in Development
      if (__DEV__) {
        const existingRoom = db.getFirstSync("SELECT id FROM rooms WHERE hotel_id = 'hotel1'");
        if (!existingRoom) {
          addRoom('hotel1', '101', 'Single', 5000);
          addRoom('hotel1', '102', 'Double', 8000);
          addRoom('hotel1', '103', 'Suite', 15000);
        }
      }
      
      setTimeout(() => setIsReady(true), 1500);
    } catch (err) {
      console.error("Startup Error:", err);
      setError('Failed to initialize the application database.');
    }
  };

  useEffect(() => {
    // Start Animation
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true })
    ]).start();

    setupApp();
  }, []);

  if (!isReady) {
    return (
      <View style={styles.splashContainer}>
        <Animated.Image 
          // Use your actual logo here once the client provides it
          source={{ uri: 'https://cdn-icons-png.flaticon.com/512/2933/2933245.png' }} 
          style={[styles.logo, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]} 
        />
        <Animated.Text style={[styles.splashText, { opacity: fadeAnim }]}>
          StayFlow
        </Animated.Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: { flex: 1, backgroundColor: '#1A237E', justifyContent: 'center', alignItems: 'center' },
  logo: { width: 120, height: 120, tintColor: '#fff', marginBottom: 20 },
  splashText: { fontSize: 32, fontWeight: 'bold', color: '#fff', letterSpacing: 2 }
});