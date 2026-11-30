// src/screens/RoomsScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'; // <-- FIX
import { useAppStore } from '../store/useAppStore';
import { Room, getRoomsByHotel, updateRoomStatus } from '../database/queries';
import { formatPKR } from '../utils/formatters';

export default function RoomsScreen() {
  const { activeHotelId, loadInitialData } = useAppStore();
  const [rooms, setRooms] = useState<Room[]>([]);

  const loadRooms = () => {
    try {
      setRooms(getRoomsByHotel(activeHotelId));
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const handleStatusChange = (roomId: string, currentStatus: string) => {
    let newStatus: 'Available' | 'Maintenance' = 'Available';

    if (currentStatus === 'Available') {
      newStatus = 'Maintenance';
    } else if (currentStatus === 'Occupied') {
      Alert.alert('Action Blocked', 'You must checkout the guest before changing room status.');
      return;
    }

    Alert.alert(
      'Confirm Status Change',
      `Change this room from ${currentStatus} to ${newStatus}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            try {
              updateRoomStatus(roomId, newStatus);
              loadRooms();
              loadInitialData(); // Update Dashboard stats
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          }
        }
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Available': return '#4CAF50';
      case 'Occupied': return '#F44336';
      case 'Cleaning': return '#FF9800';
      case 'Maintenance': return '#9E9E9E';
      default: return '#000';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Housekeeping & Status</Text>
      </View>
      
      <FlatList
        data={rooms}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <View>
                <Text style={styles.roomNum}>Room {item.room_number}</Text>
                <Text style={styles.roomType}>{item.room_type} • {formatPKR(item.rate_cents)}</Text>
              </View>
              <Text style={[styles.status, { color: getStatusColor(item.status) }]}>{item.status}</Text>
            </View>

            {/* Action Buttons for Housekeeping */}
            {item.status !== 'Occupied' && (
              <TouchableOpacity 
                style={[styles.actionBtn, { borderColor: getStatusColor(item.status) }]}
                onPress={() => handleStatusChange(item.id, item.status)}
              >
                <Text style={[styles.actionBtnText, { color: getStatusColor(item.status) }]}>
                  {item.status === 'Available' ? 'Mark as Maintenance' : 'Mark as Available'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E0E0E0' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1A237E' },
  listContainer: { padding: 16 },
  card: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 12, elevation: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  roomNum: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  roomType: { fontSize: 14, color: '#666', marginTop: 4 },
  status: { fontSize: 14, fontWeight: 'bold' },
  actionBtn: { borderWidth: 1, padding: 10, borderRadius: 8, alignItems: 'center' },
  actionBtnText: { fontSize: 14, fontWeight: 'bold' },
});
