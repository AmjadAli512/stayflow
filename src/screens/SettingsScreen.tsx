// src/screens/SettingsScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppStore } from '../store/useAppStore';

export default function SettingsScreen() {
  const { hotelDetails, saveHotelDetails } = useAppStore();
  const navigation = useNavigation<any>();
  
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (hotelDetails) {
      setName(hotelDetails.name);
      setAddress(hotelDetails.address || '');
      setPhone(hotelDetails.phone || '');
    }
  }, [hotelDetails]);

  const handleSave = () => {
    try {
      saveHotelDetails(name, address, phone);
      navigation.navigate('Dashboard');
      Alert.alert('Success', 'Hotel details updated successfully!');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        
        <View style={styles.card}>
          <Text style={styles.title}>Business Details</Text>
          <Text style={styles.subtitle}>These details will appear on printed receipts.</Text>

          <Text style={styles.label}>Hotel / Restaurant Name *</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Grand Plaza" />

          <Text style={styles.label}>Address</Text>
          <TextInput style={styles.input} value={address} onChangeText={setAddress} placeholder="e.g. 123 Main St, City" />

          <Text style={styles.label}>Phone Number</Text>
          <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="+923123456789" keyboardType="phone-pad" />

          <TouchableOpacity style={styles.button} onPress={handleSave}>
            <Text style={styles.buttonText}>Save Business Details</Text>
          </TouchableOpacity>
        </View>

        {/* NEW: Room Management Section */}
        <View style={styles.card}>
          <Text style={styles.title}>Room Management</Text>
          <Text style={styles.subtitle}>Add, edit, or view your hotel rooms.</Text>
          <TouchableOpacity style={[styles.button, { backgroundColor: '#2E7D32' }]} onPress={() => navigation.navigate('ManageRooms')}>
            <Text style={styles.buttonText}>Manage Rooms</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA', padding: 16 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 12, elevation: 2, marginBottom: 16 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1A237E', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#666', marginBottom: 20 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 8, marginTop: 12 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#FAFAFA' },
  button: { backgroundColor: '#1A237E', padding: 16, borderRadius: 8, marginTop: 16, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});