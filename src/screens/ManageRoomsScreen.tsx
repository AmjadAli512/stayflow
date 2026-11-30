// src/screens/ManageRoomsScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { addRoom, getRoomsByHotel, Room } from '../database/queries';
import { formatPKR } from '../utils/formatters';

const ROOM_TYPES = ['Single', 'Double', 'Suite', 'Deluxe', 'Family'];

export default function ManageRoomsScreen() {
  const { activeHotelId, loadInitialData } = useAppStore();
  const [rooms, setRooms] = useState<Room[]>([]);
  
  const [roomNumber, setRoomNumber] = useState('');
  const [roomType, setRoomType] = useState('Single'); // Default
  const [rate, setRate] = useState('');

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

  const handleAddRoom = () => {
    if (!roomNumber.trim() || !rate.trim()) {
      Alert.alert('Error', 'Room number and rate are required.');
      return;
    }

    const parsedRate = parseFloat(rate);
    if (isNaN(parsedRate) || parsedRate <= 0) {
      Alert.alert('Error', 'Please enter a valid rate.');
      return;
    }

    try {
      // Convert PKR to cents
      const rateCents = Math.round(parsedRate * 100);
      addRoom(activeHotelId, roomNumber, roomType, rateCents);
      
      // Reset form & refresh
      setRoomNumber('');
      setRate('');
      setRoomType('Single');
      loadRooms();
      loadInitialData(); // Update Dashboard stats
      Alert.alert('Success', 'Room added successfully!');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        
        {/* Existing Rooms List */}
        <Text style={styles.sectionTitle}>Current Rooms ({rooms.length})</Text>
        {rooms.map((r) => (
          <View key={r.id} style={styles.roomRow}>
            <View>
              <Text style={styles.roomNum}>Room {r.room_number} ({r.room_type})</Text>
              <Text style={styles.roomRate}>{formatPKR(r.rate_cents)}</Text>
            </View>
            <Text style={[styles.status, { color: r.status === 'Available' ? 'green' : 'red' }]}>{r.status}</Text>
          </View>
        ))}

        {/* Add New Room Form */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Add New Room</Text>
          
          <Text style={styles.label}>Room Number *</Text>
          <TextInput style={styles.input} placeholder="e.g. 105" value={roomNumber} onChangeText={setRoomNumber} keyboardType="default" />

          <Text style={styles.label}>Room Type</Text>
          <View style={styles.typeContainer}>
            {ROOM_TYPES.map((type) => (
              <TouchableOpacity 
                key={type} 
                style={[styles.typeBtn, roomType === type && styles.typeBtnActive]}
                onPress={() => setRoomType(type)}
              >
                <Text style={[styles.typeText, roomType === type && styles.typeTextActive]}>{type}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Rate Per Night (PKR) *</Text>
          <TextInput style={styles.input} placeholder="e.g. 5000" value={rate} onChangeText={setRate} keyboardType="decimal-pad" />

          <TouchableOpacity style={styles.button} onPress={handleAddRoom}>
            <Text style={styles.buttonText}>+ Save Room</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA', padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 12, marginTop: 8 },
  roomRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#fff', padding: 16, borderRadius: 8, marginBottom: 8, elevation: 1 },
  roomNum: { fontSize: 16, fontWeight: 'bold', color: '#1A237E' },
  roomRate: { fontSize: 14, color: '#666' },
  status: { fontSize: 12, fontWeight: 'bold' },
  formCard: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginTop: 20, elevation: 2 },
  formTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A237E', marginBottom: 12 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 8, marginTop: 12 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#FAFAFA' },
  typeContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeBtn: { borderWidth: 1, borderColor: '#ddd', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 16 },
  typeBtnActive: { backgroundColor: '#1A237E', borderColor: '#1A237E' },
  typeText: { color: '#666', fontSize: 14 },
  typeTextActive: { color: '#fff', fontWeight: 'bold' },
  button: { backgroundColor: '#1A237E', padding: 16, borderRadius: 8, marginTop: 24, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});