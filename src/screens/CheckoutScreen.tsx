// src/screens/CheckoutScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ScrollView, Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { 
  BookingDetails, 
  getBookingDetails, 
  extendBooking, 
  checkoutBooking 
} from '../database/queries';
import { useAppStore } from '../store/useAppStore';
import { generateAndViewReceipt } from '../utils/receiptGenerator';
import { formatPKR, formatDateTime } from '../utils/formatters';

type ParamList = { Checkout: { bookingId: string } };

export default function CheckoutScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<ParamList, 'Checkout'>>();
  const { bookingId } = route.params;
  
  const { loadInitialData, hotelDetails } = useAppStore();

  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [nights, setNights] = useState(1);
  const [totalBill, setTotalBill] = useState(0);
  const [balance, setBalance] = useState(0); // Negative means refund

  const [isExtendModalVisible, setExtendModalVisible] = useState(false);
  const [extendNights, setExtendNights] = useState('1');

  // NEW: State to prevent double-tapping the checkout button
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const calculateBilling = (b: BookingDetails) => {
    const inDate = new Date(b.check_in).getTime();
    const outDate = new Date(b.check_out).getTime();
    
    const diffInDays = Math.ceil((outDate - inDate) / (1000 * 60 * 60 * 24));
    const validNights = diffInDays > 0 ? diffInDays : 1;
    
    const total = validNights * b.rate_cents;
    
    setNights(validNights);
    setTotalBill(total);
    setBalance(total - b.advance_paid_cents); 
  };

  useEffect(() => {
    const data = getBookingDetails(bookingId);
    if (data) {
      setBooking(data);
      calculateBilling(data);
    }
  }, [bookingId]);

  const handleExtendStay = () => {
    const parsedNights = Number(extendNights);
    
    if (!Number.isInteger(parsedNights) || parsedNights <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid positive number of nights.');
      return;
    }

    if (booking) {
      const currentOut = new Date(booking.check_out);
      currentOut.setDate(currentOut.getDate() + parsedNights);
      
      try {
        extendBooking(booking.id, currentOut.toISOString());
        
        const updatedBooking = { ...booking, check_out: currentOut.toISOString() };
        setBooking(updatedBooking);
        calculateBilling(updatedBooking);
        setExtendModalVisible(false);
        setExtendNights('1');
      } catch (error: any) {
        Alert.alert('Extension Failed', error.message);
      }
    }
  };

  // UPDATED: Prevent double taps and handle async receipt safely
  const handleCheckout = async () => {
    if (!booking || isCheckingOut) return; // Guard against rapid taps
    
    setIsCheckingOut(true); // Disable button and show processing
    try {
      // 1. Update Database (Throws on failure, rolled back safely)
      checkoutBooking(booking.id, booking.room_id);
      loadInitialData(); 
      
      // 2. Generate Receipt (Handles its own errors internally, so this won't throw)
      await generateAndViewReceipt(hotelDetails, booking, nights, totalBill, balance);
      
      // 3. Success
      Alert.alert('Success', `Guest checked out. Room is now marked for Cleaning.`);
      navigation.goBack();
    } catch (error: any) {
      // This only catches DB failures now
      Alert.alert('Checkout Failed', error.message);
      setIsCheckingOut(false); // Re-enable button if DB fails so they can try again
    }
  };

  if (!booking) return null;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView 
        style={styles.container} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View style={styles.card}>
          <Text style={styles.title}>{booking.customer_name}</Text>
          <Text style={styles.subtitle}>Room {booking.room_number} • {booking.phone_number}</Text>
        </View>

        <View style={styles.billCard}>
          <Text style={styles.billTitle}>Billing Breakdown</Text>
          
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Check-In</Text>
            <Text style={styles.billValue}>{formatDateTime(booking.check_in)}</Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Check-Out</Text>
            <Text style={styles.billValue}>{formatDateTime(booking.check_out)}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Rate (per night)</Text>
            <Text style={styles.billValue}>{formatPKR(booking.rate_cents)}</Text>
          </View>
          
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Total Nights</Text>
            <Text style={styles.billValue}>{nights}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Total Charges</Text>
            <Text style={styles.billValue}>{formatPKR(totalBill)}</Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Advance Paid</Text>
            <Text style={styles.billValue}>- {formatPKR(booking.advance_paid_cents)}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.billRow}>
            <Text style={styles.totalLabel}>
              {balance >= 0 ? 'Balance Due' : 'Refund / Credit'}
            </Text>
            <Text style={[styles.totalValue, { color: balance >= 0 ? '#C62828' : '#2E7D32' }]}>
              {formatPKR(Math.abs(balance))}
            </Text>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.extendButton} 
          onPress={() => setExtendModalVisible(true)}
          disabled={isCheckingOut} // Disable while processing
        >
          <Text style={styles.extendButtonText}>+ Extend Stay (Add Nights)</Text>
        </TouchableOpacity>

        {/* UPDATED: Dynamic button state for checking out */}
        <TouchableOpacity 
          style={[styles.checkoutButton, isCheckingOut && { opacity: 0.7 }]} 
          onPress={handleCheckout}
          disabled={isCheckingOut}
        >
          <Text style={styles.checkoutButtonText}>
            {isCheckingOut ? 'Processing...' : 'Confirm Checkout & Generate Receipt'}
          </Text>
        </TouchableOpacity>

        <Modal visible={isExtendModalVisible} transparent={true} animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Extend Stay</Text>
              <Text style={styles.modalSubtitle}>How many additional nights?</Text>
              
              <TextInput
                style={styles.modalInput}
                keyboardType="numeric"
                value={extendNights}
                onChangeText={setExtendNights}
                placeholder="e.g. 2"
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.modalCancel} onPress={() => setExtendModalVisible(false)}>
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalConfirm} onPress={handleExtendStay}>
                  <Text style={styles.modalConfirmText}>Add Nights</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA', padding: 16 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 16, elevation: 2 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1A237E' },
  subtitle: { fontSize: 16, color: '#666', marginTop: 4 },
  billCard: { backgroundColor: '#fff', padding: 20, borderRadius: 12, elevation: 2 },
  billTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, color: '#333' },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  billLabel: { fontSize: 16, color: '#666' },
  billValue: { fontSize: 16, fontWeight: '600', color: '#333' },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 12 },
  totalLabel: { fontSize: 18, fontWeight: 'bold', color: '#1A237E' },
  totalValue: { fontSize: 18, fontWeight: 'bold' },
  extendButton: { backgroundColor: '#E3F2FD', padding: 16, borderRadius: 8, marginTop: 16, alignItems: 'center' },
  extendButtonText: { color: '#1A237E', fontSize: 16, fontWeight: 'bold' },
  checkoutButton: { backgroundColor: '#1A237E', padding: 16, borderRadius: 8, marginTop: 12, alignItems: 'center' },
  checkoutButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', padding: 20, borderRadius: 12 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A237E', marginBottom: 8 },
  modalSubtitle: { fontSize: 14, color: '#666', marginBottom: 16 },
  modalInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 18, textAlign: 'center', marginBottom: 20 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  modalCancel: { padding: 12, flex: 1, marginRight: 8, alignItems: 'center' },
  modalCancelText: { color: '#666', fontWeight: 'bold' },
  modalConfirm: { backgroundColor: '#1A237E', padding: 12, borderRadius: 8, flex: 1, marginLeft: 8, alignItems: 'center' },
  modalConfirmText: { color: '#fff', fontWeight: 'bold' },
});