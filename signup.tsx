import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { signupWithEmail } from '../../lib/firebaseAuth';

export default function Signup() {

  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign Up</Text>

      {/* Email input */}
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        style={styles.input}
      />

      {/* Password input */}
      <TextInput
        placeholder="Create Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
      />

      {/* Signup button */}
      <Pressable
        style={styles.button}
        onPress={async () => {
          try {
            const data = await signupWithEmail(email, password);

            await AsyncStorage.setItem('token', data.idToken);
            await AsyncStorage.setItem('userId', data.localId);

            Alert.alert(
  'Success',
  'Signup successful!',
  [
    {
      text: 'OK',
      onPress: () => {
        ({
          email,
          token: data.idToken,
        });

        router.replace('/(tabs)'); // ✅ ADD THIS LINE
      },
    },
  ]
);

          } catch (e: any) {
            alert(e.message);
          }
        }}
      >
        <Text style={styles.buttonText}>Create Account</Text>
      </Pressable>

      {/* Back to login */}
      <Pressable onPress={() => router.back()}>
        <Text style={styles.loginText}>
          Already have an account? <Text style={styles.loginBold}>Log in</Text>
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 14,
    borderRadius: 8,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#ff4d6d',
    padding: 14,
    borderRadius: 8,
    marginTop: 8,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 16,
  },
  loginText: {
    marginTop: 20,
    textAlign: 'center',
    color: '#555',
  },
  loginBold: {
    color: '#ff4d6d',
    fontWeight: '600',
  },
});
