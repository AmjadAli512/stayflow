// src/utils/csvGenerator.ts
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { CompletedBooking } from '../database/queries';
import { formatPKR } from './formatters';

export const exportBookingsToCSV = async (bookings: CompletedBooking[]) => {
  if (bookings.length === 0) return;

  try {
    // 1. Create CSV Headers
    let csvString = 'Guest Name,Room Number,Check-In,Check-Out,Rate (PKR),Advance (PKR),Total Billed (PKR)\n';

    // 2. Add Rows
    bookings.forEach((b) => {
      const inDate = new Date(b.check_in).getTime();
      const outDate = new Date(b.check_out).getTime();
      const nights = Math.ceil((outDate - inDate) / (1000 * 60 * 60 * 24)) || 1;
      const totalBilled = nights * b.rate_cents;

      // Clean strings to prevent CSV breaking (remove commas from names)
      const cleanName = b.customer_name.replace(/,/g, '');
      
      csvString += `${cleanName},${b.room_number},${b.check_in.split('T')[0]},${b.check_out.split('T')[0]},${(b.rate_cents / 100).toFixed(2)},${(b.advance_paid_cents / 100).toFixed(2)},${(totalBilled / 100).toFixed(2)}\n`;
    });

    // 3. Save to file
    const fileUri = `${FileSystem.documentDirectory}StayFlow_Report_${new Date().getTime()}.csv`;
    await FileSystem.writeAsStringAsync(fileUri, csvString, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    // 4. Share the file
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: 'Share Revenue Report',
        UTI: 'public.comma-separated-values-text',
      });
    }
  } catch (error) {
    console.error('Failed to export CSV:', error);
    throw new Error('Could not generate CSV file.');
  }
};