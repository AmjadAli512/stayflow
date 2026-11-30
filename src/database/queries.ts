// src/database/queries.ts
import { db } from './db';
import { v4 as uuidv4 } from 'uuid';
import { 
  validateRequiredString, 
  validatePhoneNumber, 
  validateMoneyCents, 
  validateDates 
} from '../utils/validators';

export interface BookingDetails {
  id: string;
  room_id: string;
  room_number: string;
  customer_name: string;
  phone_number: string;
  check_in: string;
  check_out: string;
  rate_cents: number;
  advance_paid_cents: number;
  status: string;
}

export interface Room {
  id: string;
  hotel_id: string;
  room_number: string;
  room_type: string;
  rate_cents: number;
  status: 'Available' | 'Occupied' | 'Cleaning' | 'Maintenance';
}

export interface ActiveBookingDetails {
  booking_id: string;
  room_number: string;
  customer_name: string;
  phone_number: string;
  check_in: string;
}

// NEW: Hotel Interface
export interface Hotel {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
}

// NEW: Fetch Hotel Details
export const getHotelById = (hotelId: string): Hotel | null => {
  try {
    return db.getFirstSync<Hotel>('SELECT id, name, address, phone FROM hotels WHERE id = ?', [hotelId]);
  } catch (error) {
    throw new Error('Failed to fetch hotel details.');
  }
};

// NEW: Update Hotel Details
export const updateHotel = (hotelId: string, name: string, address: string, phone: string) => {
  validateRequiredString(name, 'Hotel Name', 100);
  validatePhoneNumber(phone);
  
  try {
    const result = db.runSync(
      'UPDATE hotels SET name = ?, address = ?, phone = ? WHERE id = ?',
      [name.trim(), address.trim(), phone.trim(), hotelId]
    );
    if (result.changes === 0) throw new Error('Hotel not found.');
  } catch (error) {
    throw new Error('Failed to update hotel details.');
  }
};

export const addRoom = (hotelId: string, roomNumber: string, roomType: string, rateCents: number) => {
  validateRequiredString(hotelId, 'Hotel ID', 50);
  validateRequiredString(roomNumber, 'Room Number', 20);
  validateMoneyCents(rateCents, 'Room Rate', false);

  const id = uuidv4();
  try {
    db.runSync(
      'INSERT INTO rooms (id, hotel_id, room_number, room_type, rate_cents) VALUES (?, ?, ?, ?, ?)',
      [id, hotelId, roomNumber, roomType, rateCents]
    );
    return id;
  } catch (error: any) {
    if (error.message?.includes('UNIQUE constraint failed')) {
      throw new Error('A room with this number already exists in this hotel.');
    }
    throw new Error('Failed to add room.');
  }
};

export const getRoomsByHotel = (hotelId: string): Room[] => {
  validateRequiredString(hotelId, 'Hotel ID', 50);
  try {
    return db.getAllSync<Room>('SELECT * FROM rooms WHERE hotel_id = ? ORDER BY room_number ASC', [hotelId]);
  } catch (error) {
    throw new Error('Database read error');
  }
};

export const addCustomer = (fullName: string, phoneNumber: string) => {
  validateRequiredString(fullName, 'Customer Name', 100);
  validatePhoneNumber(phoneNumber);
  
  const id = uuidv4();
  try {
    db.runSync(
      'INSERT INTO customers (id, full_name, phone_number) VALUES (?, ?, ?)',
      [id, fullName.trim(), phoneNumber.trim()]
    );
    return id;
  } catch (error) {
    throw new Error('Failed to add customer.');
  }
};

export const createBooking = (
  hotelId: string, 
  roomId: string, 
  customerId: string, 
  checkIn: string, 
  checkOut: string, 
  rateCents: number, 
  advancePaidCents: number
) => {
  validateRequiredString(hotelId, 'Hotel ID', 50);
  validateRequiredString(roomId, 'Room ID', 50);
  validateRequiredString(customerId, 'Customer ID', 50);
  validateMoneyCents(rateCents, 'Rate', false);
  validateMoneyCents(advancePaidCents, 'Advance Paid', true);
  validateDates(checkIn, checkOut);

  const bookingId = uuidv4();
  
  try {
    db.withTransactionSync(() => {
      const room = db.getFirstSync<{ hotel_id: string, status: string }>(
        'SELECT hotel_id, status FROM rooms WHERE id = ?', 
        [roomId]
      );

      if (!room) throw new Error('Room does not exist.');
      if (room.hotel_id !== hotelId) throw new Error('Room does not belong to this hotel.');

      const overlap = db.getFirstSync<{ id: string }>(
        `SELECT id FROM bookings 
         WHERE room_id = ? AND status = 'Active' 
         AND (check_out > ? AND check_in < ?)`,
        [roomId, checkIn, checkOut]
      );
      
      if (overlap) throw new Error('Room is already booked for these dates.');

      db.runSync(
        `INSERT INTO bookings (id, hotel_id, room_id, customer_id, check_in, check_out, rate_cents, advance_paid_cents) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [bookingId, hotelId, roomId, customerId, checkIn, checkOut, rateCents, advancePaidCents]
      );
      
      const updateResult = db.runSync(
        "UPDATE rooms SET status = 'Occupied' WHERE id = ? AND status = 'Available'",
        [roomId]
      );

      if (updateResult.changes === 0) throw new Error('Room status changed concurrently.');
    });
    
    return bookingId;
  } catch (error: any) {
    if (error.message.includes('Room') || error.message.includes('booked')) throw error;
    throw new Error('Failed to create booking due to database error.');
  }
};

export const getActiveBookings = (hotelId: string): ActiveBookingDetails[] => {
  try {
    return db.getAllSync<ActiveBookingDetails>(`
      SELECT 
        b.id as booking_id, 
        r.room_number, 
        c.full_name as customer_name, 
        c.phone_number, 
        b.check_in
      FROM bookings b
      JOIN customers c ON b.customer_id = c.id
      JOIN rooms r ON b.room_id = r.id
      WHERE b.hotel_id = ? AND b.status = 'Active'
      ORDER BY b.check_in DESC
    `, [hotelId]);
  } catch (error) {
    throw new Error('Failed to fetch active bookings.');
  }
};

export const getBookingDetails = (bookingId: string): BookingDetails | null => {
  try {
    return db.getFirstSync<BookingDetails>(`
      SELECT 
        b.id, b.room_id, r.room_number, c.full_name as customer_name, c.phone_number,
        b.check_in, b.check_out, b.rate_cents, b.advance_paid_cents, b.status
      FROM bookings b
      JOIN customers c ON b.customer_id = c.id
      JOIN rooms r ON b.room_id = r.id
      WHERE b.id = ?
    `, [bookingId]);
  } catch (error) {
    throw new Error('Failed to fetch booking details.');
  }
};

export const extendBooking = (bookingId: string, newCheckOutDate: string) => {
  try {
    db.withTransactionSync(() => {
      // 1. Verify booking is Active
      const booking = db.getFirstSync<{ room_id: string, check_in: string, status: string }>(
        "SELECT room_id, check_in, status FROM bookings WHERE id = ?",
        [bookingId]
      );

      if (!booking) throw new Error('Booking not found.');
      if (booking.status !== 'Active') throw new Error('Only active bookings can be extended.');
      if (newCheckOutDate <= booking.check_in) throw new Error('New checkout must be after check-in.');

      // 2. Check for overlaps with other bookings
      const overlap = db.getFirstSync<{ id: string }>(
        `SELECT id FROM bookings 
         WHERE room_id = ? AND id != ? AND status = 'Active' 
         AND (check_out > ? AND check_in < ?)`,
        [booking.room_id, bookingId, booking.check_in, newCheckOutDate]
      );

      if (overlap) throw new Error('Extension overlaps with another active booking for this room.');

      // 3. Apply Extension
      db.runSync(
        "UPDATE bookings SET check_out = ? WHERE id = ? AND status = 'Active'",
        [newCheckOutDate, bookingId]
      );
    });
  } catch (error: any) {
    throw new Error(error.message || 'Failed to extend booking.');
  }
};

export const checkoutBooking = (bookingId: string, roomId: string) => {
  try {
    db.withTransactionSync(() => {
      // 1. Mark booking as Completed (Only if Active)
      const bookingResult = db.runSync(
        "UPDATE bookings SET status = 'Completed' WHERE id = ? AND status = 'Active'",
        [bookingId]
      );
      
      if (bookingResult.changes === 0) throw new Error('Booking not found or already completed.');

      // 2. Mark room as Cleaning (Only if Occupied)
      const roomResult = db.runSync(
        "UPDATE rooms SET status = 'Cleaning' WHERE id = ? AND status = 'Occupied'",
        [roomId]
      );

      if (roomResult.changes === 0) throw new Error('Room was not marked as Occupied.');
    });
  } catch (error: any) {
    throw new Error(error.message || 'Failed to complete checkout.');
  }
};

export const updateRoomStatus = (roomId: string, status: 'Available' | 'Occupied' | 'Cleaning' | 'Maintenance') => {
  try {
    const result = db.runSync(
      "UPDATE rooms SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [status, roomId]
    );
    if (result.changes === 0) {
      throw new Error(`Room with ID ${roomId} not found.`);
    }
  } catch (error) {
    throw new Error('Failed to update room status.');
  }
};

export interface CompletedBooking {
  id: string;
  customer_name: string;
  room_number: string;
  check_in: string;
  check_out: string;
  rate_cents: number;
  advance_paid_cents: number;
}

export const getCompletedBookings = (hotelId: string): CompletedBooking[] => {
  try {
    return db.getAllSync<CompletedBooking>(`
      SELECT 
        b.id, c.full_name as customer_name, r.room_number, 
        b.check_in, b.check_out, b.rate_cents, b.advance_paid_cents
      FROM bookings b
      JOIN customers c ON b.customer_id = c.id
      JOIN rooms r ON b.room_id = r.id
      WHERE b.hotel_id = ? AND b.status = 'Completed'
      ORDER BY b.check_out DESC
    `, [hotelId]);
  } catch (error) {
    throw new Error('Failed to fetch completed bookings.');
  }
};