// src/screens/DashboardScreen.tsx
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'; 
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useAppStore } from '../store/useAppStore';
import RoomCard from '../components/RoomCard';
import { Room } from '../database/queries';

export default function DashboardScreen() {
  // 1. Fetch hotelDetails and loadInitialData from the store
  const { rooms, hotelDetails, loadInitialData } = useAppStore();
  const navigation = useNavigation<NativeStackNavigationProp<any>>();

  useEffect(() => {
    // 2. Load both Hotel Details and Rooms on mount
    loadInitialData();
  }, []);

  const availableRooms = rooms.filter((r: Room) => r.status === 'Available').length;
  const occupiedRooms = rooms.filter((r: Room) => r.status === 'Occupied').length;

  // 3. Navigate to CheckIn if Available, otherwise show Alert
  const handleRoomPress = (room: Room) => {
    if (room.status === 'Available') {
      navigation.navigate('CheckIn', { room });
    } else if (room.status === 'Occupied') {
      Alert.alert('Room Occupied', 'This room is currently occupied.');
    } else {
      Alert.alert('Room Unavailable', `This room is currently marked as ${room.status}.`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {/* 4. Dynamically display the Hotel Name from Settings */}
        <Text style={styles.title}>{hotelDetails?.name || 'StayFlow Dashboard'}</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{rooms.length}</Text>
          <Text style={styles.statLabel}>Total Rooms</Text>
        </View>
        <View style={[styles.statBox, styles.statBoxGreen]}>
          <Text style={[styles.statNumber, { color: '#2E7D32' }]}>{availableRooms}</Text>
          <Text style={styles.statLabel}>Available</Text>
        </View>
        <View style={[styles.statBox, styles.statBoxRed]}>
          <Text style={[styles.statNumber, { color: '#C62828' }]}>{occupiedRooms}</Text>
          <Text style={styles.statLabel}>Occupied</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Your Rooms</Text>
      <FlatList
        data={rooms}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <RoomCard room={item} onPress={handleRoomPress} />
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No rooms found. Please add rooms.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E0E0E0' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1A237E' },
  statsContainer: { flexDirection: 'row', padding: 16, justifyContent: 'space-between' },
  statBox: { flex: 1, backgroundColor: '#fff', padding: 16, borderRadius: 12, marginHorizontal: 4, alignItems: 'center', elevation: 2 },
  statBoxGreen: { backgroundColor: '#E8F5E9' },
  statBoxRed: { backgroundColor: '#FFEBEE' },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  statLabel: { fontSize: 12, color: '#666', marginTop: 4 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginHorizontal: 20, marginTop: 10, marginBottom: 10, color: '#333' },
  listContainer: { paddingHorizontal: 16, paddingBottom: 20 },
  emptyText: { textAlign: 'center', color: '#999', marginTop: 20 },
});