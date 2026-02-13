import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { FlatList, Image, Text, View } from 'react-native';
import { fetchPlaces } from '../db/placesDb'; // ✅ SQLITE FETCH

export default function Places() {
  const [places, setPlaces] = useState<any[]>([]);

  useEffect(() => {
  const loadPlaces = async () => {
    const userId = await AsyncStorage.getItem('userId');
    if (!userId) return;

    const userPlaces = await fetchPlaces(userId);
    setPlaces(userPlaces);
  };

  loadPlaces();
}, []);

  return (
    <FlatList
      data={places}
      keyExtractor={(item) => item.id} // ✅ SQLite primary key
      renderItem={({ item }) => (
        <View
          style={{
            margin: 12,
            padding: 10,
            backgroundColor: '#fff',
            borderRadius: 10,
          }}
        >
          <Image
            source={{ uri: item.imageUri }}
            style={{ height: 160, borderRadius: 10 }}
          />
          <Text style={{ marginTop: 8, fontWeight: '600' }}>
            📍 {item.address}
          </Text>
          <Text>
            Lat: {item.latitude}, Lng: {item.longitude}
          </Text>
        </View>
      )}
    />
  );
}
