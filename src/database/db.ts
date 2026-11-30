// src/database/db.ts
import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('stayflow.db');

export const initDatabase = (): void => {
  try {
    db.execSync('PRAGMA journal_mode = WAL;');
    db.execSync('PRAGMA busy_timeout = 2000;');
    db.execSync('PRAGMA foreign_keys = ON;');

    const result = db.getFirstSync<{ user_version: number }>('PRAGMA user_version');
    const currentVersion = result?.user_version ?? 0;

    if (currentVersion === 1) {
      db.execSync('DROP TABLE IF EXISTS bookings; DROP TABLE IF EXISTS customers; DROP TABLE IF EXISTS rooms; DROP TABLE IF EXISTS hotels;');
    }

    if (currentVersion < 2) {
      // 1. Create tables inside the transaction
      db.withTransactionSync(() => {
        db.execSync(`
          CREATE TABLE IF NOT EXISTS hotels (
            id TEXT PRIMARY KEY NOT NULL,
            name TEXT NOT NULL,
            address TEXT,
            phone TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
          );

          CREATE TABLE IF NOT EXISTS rooms (
            id TEXT PRIMARY KEY NOT NULL,
            hotel_id TEXT NOT NULL,
            room_number TEXT NOT NULL,
            room_type TEXT NOT NULL,
            rate_cents INTEGER NOT NULL CHECK(rate_cents >= 0),
            status TEXT DEFAULT 'Available' CHECK(status IN ('Available', 'Occupied', 'Cleaning', 'Maintenance')),
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE,
            UNIQUE(hotel_id, room_number)
          );

          CREATE TABLE IF NOT EXISTS customers (
            id TEXT PRIMARY KEY NOT NULL,
            full_name TEXT NOT NULL,
            phone_number TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
          );

          CREATE TABLE IF NOT EXISTS bookings (
            id TEXT PRIMARY KEY NOT NULL,
            hotel_id TEXT NOT NULL,
            room_id TEXT NOT NULL,
            customer_id TEXT NOT NULL,
            check_in TEXT NOT NULL,
            check_out TEXT NOT NULL,
            rate_cents INTEGER NOT NULL CHECK(rate_cents >= 0),
            advance_paid_cents INTEGER DEFAULT 0 CHECK(advance_paid_cents >= 0),
            status TEXT DEFAULT 'Active' CHECK(status IN ('Active', 'Completed', 'Cancelled')),
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE RESTRICT,
            FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE RESTRICT,
            FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT
          );

          CREATE INDEX IF NOT EXISTS idx_rooms_hotel ON rooms(hotel_id);
          CREATE INDEX IF NOT EXISTS idx_bookings_room_status ON bookings(room_id, status);
        `);
      });
      
      // 2. Update version OUTSIDE the transaction
      db.execSync('PRAGMA user_version = 2;');
    }
  } catch (error) {
    console.error('Database init failed.'); 
    throw error;
  }
};