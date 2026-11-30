// src/screens/BookingsScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'; // <-- FIX
import { useAppStore } from '../store/useAppStore';
import { ActiveBookingDetails, getActiveBookings } from '../database/queries';
import { useNavigation } from '@react-navigation/native';
import { formatDateTime } from '../utils/formatters';

export default function BookingsScreen() {
  const { activeHotelId } = useAppStore();
  const navigation = useNavigation<any>();
  
  const [bookings, setBookings] = useState<ActiveBookingDetails[]>([]);
  const [refreshing, setRefreshing] = useState(false);

    const loadBookings = () => {
    setRefreshing(true);
    try {
      const data = getActiveBookings(activeHotelId);
      setBookings(data);
    } catch (error) {
      console.error(error);
    } finally {
      setRefreshing(false); // Stop the spinner
    }
  };

  useEffect(() => {
    // Refresh the list every time this screen comes into focus
    const unsubscribe = navigation.addListener('focus', () => {
      loadBookings();
    });
    return unsubscribe;
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Active Guests</Text>
      </View>
      
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.booking_id}
        contentContainerStyle={styles.listContainer}
        onRefresh={loadBookings}
        refreshing={refreshing}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.card} 
            onPress={() => navigation.navigate('Checkout', { bookingId: item.booking_id })}
          >
            <View style={styles.row}>
              <Text style={styles.guestName}>{item.customer_name}</Text>
              <Text style={styles.roomNumber}>Room {item.room_number}</Text>
            </View>
            <Text style={styles.phone}>📞 {item.phone_number}</Text>
            <Text style={styles.date}>Checked in: {formatDateTime(item.check_in)}</Text>
            
            <View style={styles.actionRow}>
               <Text style={styles.checkoutPrompt}>Tap to Checkout →</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No active guests right now.</Text>
        }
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
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  guestName: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  roomNumber: { fontSize: 16, fontWeight: 'bold', color: '#1A237E' },
  phone: { fontSize: 14, color: '#666', marginBottom: 4 },
  date: { fontSize: 14, color: '#666', marginBottom: 12 },
  actionRow: { borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 12, alignItems: 'center' },
  checkoutPrompt: { color: '#1A237E', fontWeight: 'bold', fontSize: 14 },
  emptyText: { textAlign: 'center', color: '#999', marginTop: 40 },
});