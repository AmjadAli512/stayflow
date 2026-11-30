// src/store/useAppStore.ts
import { create } from 'zustand';
import { Room, Hotel, getRoomsByHotel, getHotelById, updateHotel } from '../database/queries';

interface AppState {
  activeHotelId: string;
  hotelDetails: Hotel | null;
  rooms: Room[];
  isLoading: boolean;
  error: string | null;
  loadInitialData: () => void;
  saveHotelDetails: (name: string, address: string, phone: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  activeHotelId: 'hotel1',
  hotelDetails: null,
  rooms: [],
  isLoading: false,
  error: null,
  
  loadInitialData: () => {
    set({ isLoading: true, error: null });
    try {
      const hotel = getHotelById(get().activeHotelId);
      const roomData = getRoomsByHotel(get().activeHotelId);
      set({ hotelDetails: hotel, rooms: roomData, isLoading: false });
    } catch (err) {
      set({ rooms: [], hotelDetails: null, isLoading: false, error: 'Failed to load data.' });
    }
  },

  saveHotelDetails: (name, address, phone) => {
    try {
      updateHotel(get().activeHotelId, name, address, phone);
      const updatedHotel = getHotelById(get().activeHotelId);
      set({ hotelDetails: updatedHotel });
    } catch (error: any) {
      throw error;
    }
  }
}));