# StayFlow 🏨
**A Lightweight, Offline-First Hotel & Room Management App**

StayFlow is a cross-platform mobile application built with React Native and Expo, designed specifically for small hotels, guesthouses, and restaurants. It allows receptionists and owners to manage room reservations, guest check-ins/check-outs, billing, and revenue reporting **100% offline**, with data securely stored locally on the device.

## ✨ Features

*   **Offline-First Architecture:** Powered by SQLite, the app works flawlessly without an internet connection.
*   **Dashboard & Room Status:** Real-time visual overview of Available, Occupied, Cleaning, and Maintenance rooms.
*   **Guest Check-In/Out:** Quick registration with mandatory Pakistani phone number validation.
*   **Smart Billing Engine:** Automatically calculates nights (minimum 1 night rule) and handles advance payments, refunds, and extension of stays.
*   **PDF Receipt Generation:** Generates professional, branded PDF receipts natively on the device (viewable and printable).
*   **Revenue Reports:** Filter revenue by Today, This Week, This Month, or All Time.
*   **CSV Export:** Export completed bookings and revenue data directly to Excel/CSV for accounting.
*   **Custom Branding:** Update hotel name, address, and phone number in the Settings tab, which dynamically updates the app header and PDF receipts.
*   **Lightweight:** Optimized for a small APK size (<20MB) to run smoothly on budget Android devices.

## 🛠️ Tech Stack

*   **Framework:** [React Native](https://reactnative.dev/) (via [Expo SDK 58](https://expo.dev/))
*   **Language:** [TypeScript](https://www.typescriptlang.org/)
*   **State Management:** [Zustand](https://github.com/pmndrs/zustand)
*   **Local Database:** [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/)
*   **Navigation:** [React Navigation (Bottom Tabs & Stack)](https://reactnavigation.org/)
*   **PDF & CSV Generation:** `expo-print`, `expo-file-system`, `expo-sharing`
*   **Icons:** `@expo/vector-icons` (Ionicons)

## 🚀 Getting Started (Local Development)

### Prerequisites
*   [Node.js](https://nodejs.org/) (LTS version recommended)
*   [Android Studio](https://developer.android.com/studio) (for the Android Emulator)
*   [Expo Go](https://expo.dev/client) app on your physical device (optional)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/stayflow.git
   cd stayflow
