// src/screens/CheckInScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Room, addCustomer, createBooking } from '../database/queries';
import { useAppStore } from '../store/useAppStore';
import { formatPKR } from '../utils/formatters';

type ParamList = { CheckIn: { room: Room } };

export default function CheckInScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<ParamList, 'CheckIn'>>();
  const { room } = route.params;
  const { loadInitialData, activeHotelId } = useAppStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [advance, setAdvance] = useState('');
  const [days, setDays] = useState('1'); // NEW: Number of days

  const handleCheckIn = () => {
    if (!name.trim() || !phone.trim()) {
      Alert.alert('Error', 'Customer name and phone number are required.');
      return;
    }

    const parsedDays = parseInt(days);
    if (isNaN(parsedDays) || parsedDays <= 0) {
      Alert.alert('Error', 'Please enter a valid number of days.');
      return;
    }

    try {
      const advanceCents = advance ? Math.round(parseFloat(advance) * 100) : 0;
      const customerId = addCustomer(name, phone);

      // Calculate Check-out date based on days entered
      const checkInDate = new Date();
      const checkOutDate = new Date(checkInDate);
      checkOutDate.setDate(checkOutDate.getDate() + parsedDays);

      createBooking(
        activeHotelId,
        room.id,
        customerId,
        checkInDate.toISOString(),
        checkOutDate.toISOString(),
        room.rate_cents,
        advanceCents
      );

      loadInitialData();
      Alert.alert('Success', `Room ${room.room_number} checked in for ${parsedDays} night(s).`);
      navigation.goBack();

    } catch (error: any) {
      Alert.alert('Check-In Failed', error.message);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView 
        style={styles.container} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View style={styles.card}>
          <Text style={styles.title}>Room {room.room_number}</Text>
          <Text style={styles.subtitle}>{room.room_type} - {formatPKR(room.rate_cents)}/night</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Customer Name *</Text>
          <TextInput style={styles.input} placeholder="e.g. Ali Khan" value={name} onChangeText={setName} />

          <Text style={styles.label}>Phone Number *</Text>
          <TextInput style={styles.input} placeholder="+923123456789" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />

          <Text style={styles.label}>Number of Days *</Text>
          <TextInput style={styles.input} placeholder="e.g. 2" keyboardType="numeric" value={days} onChangeText={setDays} />

          <Text style={styles.label}>Advance Payment (PKR)</Text>
          <TextInput style={styles.input} placeholder="e.g. 5000" keyboardType="decimal-pad" value={advance} onChangeText={setAdvance} />

          <TouchableOpacity style={styles.button} onPress={handleCheckIn}>
            <Text style={styles.buttonText}>Confirm Check-In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA', padding: 16 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 20, elevation: 2 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1A237E' },
  subtitle: { fontSize: 16, color: '#666', marginTop: 4 },
  form: { backgroundColor: '#fff', padding: 20, borderRadius: 12, elevation: 2 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 8, marginTop: 12 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#FAFAFA' },
  button: { backgroundColor: '#1A237E', padding: 16, borderRadius: 8, marginTop: 24, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});