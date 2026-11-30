// Room information card component.
// src/components/RoomCard.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Room } from '../database/queries';

interface RoomCardProps {
  room: Room;
  onPress: (room: Room) => void;
}

export default function RoomCard({ room, onPress }: RoomCardProps) {
  // Determine card colors based on status
  const getStatusColor = () => {
    switch (room.status) {
      case 'Available': return '#4CAF50'; // Green
      case 'Occupied': return '#F44336';  // Red
      case 'Cleaning': return '#FF9800';  // Orange
      default: return '#9E9E9E';          // Grey
    }
  };

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(room)} activeOpacity={0.8}>
      <View style={[styles.statusBar, { backgroundColor: getStatusColor() }]} />
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.roomNumber}>Room {room.room_number}</Text>
          <Text style={[styles.statusText, { color: getStatusColor() }]}>{room.status}</Text>
        </View>
        <Text style={styles.roomType}>{room.room_type}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    overflow: 'hidden',
    elevation: 2, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  statusBar: {
    width: 8,
    height: '100%',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  roomNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  roomType: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  rate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A237E',
  },
});