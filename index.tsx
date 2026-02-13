import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { push, ref } from 'firebase/database';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { usePlaces } from '../context/PlacesContext';
import { insertPlace } from '../db/placesDb';
import { db } from '../firebase/firebaseConfig';

export default function Home() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [region, setRegion] = useState<any>(null);
  
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const { addPlace } = usePlaces();
  const router = useRouter();

  // 📸 CAMERA
  const openCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      alert('Camera permission is required');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled && result.assets?.length) {
      setImageUri(result.assets[0].uri);
    }
  };

  // 🌍 GET ADDRESS (SAFE)
const getAddressFromCoords = async (lat: number, lng: number) => {
  try {
    const res = await Location.reverseGeocodeAsync({
      latitude: lat,
      longitude: lng,
    });

    if (!res.length) return 'Unknown location';

    const addr = res[0];
    return `${addr.name || ''}, ${addr.city || ''}, ${addr.region || ''}`;
  } catch (error) {
    console.log('Reverse geocode failed:', error);
    return 'Unknown location'; // ✅ fallback
  }
};

// ☁️ SAVE TO FIREBASE (PER USER)
const saveToFirebase = async (data: any) => {
  const userId = await AsyncStorage.getItem('userId');

  if (!userId) {
    throw new Error('User not logged in');
  }

  await push(ref(db, `users/${userId}/places`), data);
};


  // ✅ SUBMIT

  const submitHandler = async () => {
    if (!imageUri || !location) {
      alert('Image & location required');
      return;
    }

    const address = await getAddressFromCoords(
      location.latitude,
      location.longitude
    );

    const newPlace = {
      id: Date.now().toString(),
      imageUri,
      latitude: location.latitude,
      longitude: location.longitude,
      address,
    };

    addPlace(newPlace);
    await saveToFirebase(newPlace);

  const userId = await AsyncStorage.getItem('userId');

if (!userId) {
  alert('User not logged in. Please login again.');
  return;
}

await insertPlace({
  id: newPlace.id,
  userId, // ✅ guaranteed string
  imageUri: newPlace.imageUri,
  address: newPlace.address,
  latitude: newPlace.latitude,
  longitude: newPlace.longitude,
});

    alert('Saved successfully ');
   router.push('/(tabs)/places');
  };

  // 📍 PICK LOCATION (SAFE)
const pickLocation = async () => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      alert('Location permission is required');
      return;
    }

    const currentLocation = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    const newRegion = {
      latitude: currentLocation.coords.latitude,
      longitude: currentLocation.coords.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };

    setRegion(newRegion);
    setLocation({
      latitude: newRegion.latitude,
      longitude: newRegion.longitude,
    });
  } catch (error) {
    console.log('Location error:', error);
    alert('Unable to fetch location. Try again.');
  }
};

  return (
    <View style={styles.container}>
      {/* PREVIEW BOX */}
      <View style={styles.previewBox}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.preview} />
        ) : (
          <Ionicons name="image-outline" size={60} color="#9ca3af" />
        )}
      </View>

      {/* CAMERA BUTTON */}
      <Pressable style={styles.cameraButton} onPress={openCamera}>
        <Ionicons name="camera" size={28} color="#fff" />
        <Text style={styles.btnText}>Take Photo</Text>
      </Pressable>

      {/* MAP */}
      {region && (
        <View style={styles.previewBox}>
          <MapView
            style={styles.map}
            region={region}
            onPress={(e) => {
              const { latitude, longitude } = e.nativeEvent.coordinate;
              setLocation({ latitude, longitude });
              setRegion({
                latitude,
                longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              });
            }}
          >
            {location && <Marker coordinate={location} />}
          </MapView>
        </View>
      )}

      {/* LOCATION BUTTON */}
      <Pressable style={styles.locationButton} onPress={pickLocation}>
        <Ionicons name="location" size={26} color="#fff" />
        <Text style={styles.btnText}>Pick Location</Text>
      </Pressable>

      {/* SUBMIT BUTTON */}
      <Pressable
        style={[styles.locationButton, { backgroundColor: '#0f766e' }]}
        onPress={submitHandler}
      >
        <Ionicons name="checkmark-circle" size={26} color="#fff" />
        <Text style={styles.btnText}>Submit</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 20,
  },
  previewBox: {
    width: '90%',
    height: 190,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#d1d5db',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 12,
    backgroundColor: '#f9fafb',
  },
  preview: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  cameraButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563eb',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16a34a',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 8,
  },
  btnText: {
    color: '#fff',
    marginLeft: 10,
    fontSize: 16,
    fontWeight: '600',
  },
  map: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
});
