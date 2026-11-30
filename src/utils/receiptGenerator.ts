// src/utils/receiptGenerator.ts
import * as Print from 'expo-print';
import { Alert } from 'react-native';
import { Hotel, BookingDetails } from '../database/queries';
import { formatPKR, formatDateTime } from './formatters';

// FIX: Simple HTML escaping to prevent XSS/formatting breaks
const escapeHtml = (unsafe: string) => {
  return (unsafe || '').toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

export const generateAndViewReceipt = async (
  hotel: Hotel | null, 
  booking: BookingDetails, 
  nights: number, 
  totalBill: number, 
  balance: number
) => {
  try {
    // Fallback if hotel details are missing
    const safeHotelName = escapeHtml(hotel?.name || 'StayFlow Hotel');
    const safeAddress = escapeHtml(hotel?.address || 'Address not provided');
    const safePhone = escapeHtml(hotel?.phone || 'Phone not provided');

    const htmlContent = `
      <html>
        <head>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; }
            .header { text-align: center; border-bottom: 2px solid #1A237E; padding-bottom: 20px; margin-bottom: 20px; }
            .header h1 { margin: 0; color: #1A237E; }
            .header p { margin: 5px 0; color: #666; }
            .details { margin-bottom: 30px; }
            .details p { margin: 5px 0; }
            .table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            .table th, .table td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
            .table th { background-color: #f5f5f5; }
            .totals { text-align: right; margin-top: 20px; }
            .totals p { margin: 5px 0; font-size: 16px; }
            .totals .grand-total { font-size: 20px; font-weight: bold; color: #1A237E; border-top: 2px solid #1A237E; padding-top: 10px; }
            .footer { text-align: center; margin-top: 50px; color: #999; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${safeHotelName}</h1>
            <p>${safeAddress}</p>
            <p>${safePhone}</p>
          </div>

          <div class="details">
            <p><strong>Guest Name:</strong> ${escapeHtml(booking.customer_name)}</p>
            <p><strong>Room Number:</strong> ${escapeHtml(booking.room_number)}</p>
            <p><strong>Check-In:</strong> ${formatDateTime(booking.check_in)}</p>
            <p><strong>Check-Out:</strong> ${formatDateTime(booking.check_out)}</p>
          </div>

          <table class="table">
            <tr>
              <th>Description</th>
              <th>Amount</th>
            </tr>
            <tr>
              <td>Room Charges (${nights} night${nights > 1 ? 's' : ''} @ ${formatPKR(booking.rate_cents)})</td>
              <td>${formatPKR(totalBill)}</td>
            </tr>
            <tr>
              <td>Advance Paid</td>
              <td>- ${formatPKR(booking.advance_paid_cents)}</td>
            </tr>
          </table>

          <div class="totals">
            <p class="grand-total">
              ${balance >= 0 ? 'Balance Due: ' : 'Refund/Credit: '} 
              ${formatPKR(Math.abs(balance))}
            </p>
          </div>

          <div class="footer">
            <p>Thank you for staying with us!</p>
            <p>Generated on ${formatDateTime(new Date().toISOString())}</p>
          </div>
        </body>
      </html>
    `;

    await Print.printAsync({ html: htmlContent });

  } catch (error) {
    console.error('Failed to generate receipt:', error);
    // FIX: Use React Native Alert instead of browser alert
    Alert.alert('Receipt Error', 'Checkout successful, but the receipt could not be opened.');
  }
};