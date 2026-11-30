// src/screens/ReportsScreen.tsx
import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { useAppStore } from '../store/useAppStore';
import { CompletedBooking, getCompletedBookings } from '../database/queries';
import { formatPKR } from '../utils/formatters';
import { exportBookingsToCSV } from '../utils/csvGenerator';

const FILTERS = ['Today', 'This Week', 'This Month', 'All Time'];

export default function ReportsScreen() {
  const { activeHotelId } = useAppStore();
  const [bookings, setBookings] = useState<CompletedBooking[]>([]);
  const [activeFilter, setActiveFilter] = useState('This Month');

  useFocusEffect(
    useCallback(() => {
      try {
        setBookings(getCompletedBookings(activeHotelId));
      } catch (error) {
        console.error(error);
      }
    }, [activeHotelId])
  );

  const { filteredBookings, totalRevenue } = useMemo(() => {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    let filtered = bookings;

    if (activeFilter === 'Today') {
      filtered = bookings.filter(b => new Date(b.check_out).getTime() >= startOfDay);
    } else if (activeFilter === 'This Week') {
      filtered = bookings.filter(b => new Date(b.check_out).getTime() >= startOfWeek);
    } else if (activeFilter === 'This Month') {
      filtered = bookings.filter(b => new Date(b.check_out).getTime() >= startOfMonth);
    }

    const revenue = filtered.reduce((sum, b) => {
      const inDate = new Date(b.check_in).getTime();
      const outDate = new Date(b.check_out).getTime();
      const nights = Math.ceil((outDate - inDate) / (1000 * 60 * 60 * 24)) || 1;
      return sum + (nights * b.rate_cents);
    }, 0);

    return { filteredBookings: filtered, totalRevenue: revenue };
  }, [bookings, activeFilter]);

  const handleExport = async () => {
    if (filteredBookings.length === 0) {
      Alert.alert('No Data', 'There are no bookings to export for this period.');
      return;
    }
    try {
      await exportBookingsToCSV(filteredBookings);
    } catch (error: any) {
      Alert.alert('Export Failed', error.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Revenue Reports</Text>
      </View>

      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Billed Revenue</Text>
          <Text style={styles.summaryValue}>{formatPKR(totalRevenue)}</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total Stays</Text>
          <Text style={styles.summaryValue}>{filteredBookings.length}</Text>
        </View>
      </View>

      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {FILTERS.map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[styles.filterBtn, activeFilter === filter && styles.filterBtnActive]}
              onPress={() => setActiveFilter(filter)}
            >
              <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredBookings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => {
          const inDate = new Date(item.check_in).getTime();
          const outDate = new Date(item.check_out).getTime();
          const nights = Math.ceil((outDate - inDate) / (1000 * 60 * 60 * 24)) || 1;
          const billed = nights * item.rate_cents;

          return (
            <View style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.guestName}>{item.customer_name}</Text>
                <Text style={styles.revenueText}>{formatPKR(billed)}</Text>
              </View>
              <Text style={styles.roomInfo}>Room {item.room_number} • {nights} Night(s)</Text>
              <Text style={styles.dateInfo}>Checked out: {new Date(item.check_out).toLocaleDateString()}</Text>
            </View>
          );
        }}
        ListEmptyComponent={<Text style={styles.emptyText}>No completed stays for this period.</Text>}
      />

      <TouchableOpacity style={styles.exportBtn} onPress={handleExport}>
        <Text style={styles.exportBtnText}>⬇ Export to CSV (Excel)</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E0E0E0' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1A237E' },
  summaryContainer: { flexDirection: 'row', padding: 16, gap: 12 },
  summaryCard: { flex: 1, backgroundColor: '#1A237E', padding: 16, borderRadius: 12, elevation: 3 },
  summaryLabel: { color: '#B3C6FF', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },
  summaryValue: { color: '#fff', fontSize: 22, fontWeight: 'bold', marginTop: 8 },
  filterContainer: { marginBottom: 12 },
  filterScroll: { paddingHorizontal: 16, gap: 8 },
  filterBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: '#E0E0E0' },
  filterBtnActive: { backgroundColor: '#1A237E' },
  filterText: { color: '#666', fontWeight: '600' },
  filterTextActive: { color: '#fff' },
  listContainer: { paddingHorizontal: 16, paddingBottom: 80 },
  card: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 10, elevation: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  guestName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  revenueText: { fontSize: 16, fontWeight: 'bold', color: '#2E7D32' },
  roomInfo: { fontSize: 14, color: '#1A237E', marginBottom: 4 },
  dateInfo: { fontSize: 12, color: '#999' },
  emptyText: { textAlign: 'center', color: '#999', marginTop: 40 },
  exportBtn: { position: 'absolute', bottom: 16, left: 16, right: 16, backgroundColor: '#2E7D32', padding: 16, borderRadius: 12, alignItems: 'center', elevation: 4 },
  exportBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});