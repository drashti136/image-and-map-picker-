import { Stack } from 'expo-router';
import * as SQLite from 'expo-sqlite';
import { useEffect } from 'react';
import { PlaceProvider } from './context/PlacesContext';
import { initDb } from './db/placesDb';

function RootNavigator() {

  useEffect(() => {
    const setupDb = async () => {
      await initDb(); // ✅ create table

      // 🔍 DEBUG: check columns
      const db = await SQLite.openDatabaseAsync('places.db');
      const columns = await db.getAllAsync(
        'PRAGMA table_info(places);'
      );
      console.log('PLACES TABLE COLUMNS:', columns);
    };

    setupDb();
  }, []);

  const isLoggedIn = false;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {isLoggedIn ? (
        <Stack.Screen name="(tabs)" />
      ) : (
        <Stack.Screen name="(auth)" />
      )}
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <PlaceProvider>
      <RootNavigator />
    </PlaceProvider>
  );
}
