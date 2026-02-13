import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { loginWithEmail } from '../../lib/firebaseAuth';

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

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
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
      />

      {/* Forgot password */}
      <Pressable onPress={() => alert('Forgot password logic here')}>
        <Text style={styles.forgot}>Forgot password?</Text>
      </Pressable>

      {/* Login button */}
      <Pressable
  style={styles.button}
  onPress={async () => {
    try {
      const data = await loginWithEmail(email, password);

    await AsyncStorage.setItem('token', data.idToken);
    await AsyncStorage.setItem('userId', data.localId);

      ({ email, token: data.idToken });
      router.replace('/(tabs)'); // ✅ go to Welcome page
    } catch (e: any) {
      alert(e.message);
    }
  }}
>
  <Text style={styles.buttonText}>Login</Text>
</Pressable>


      {/* Sign up link */}
      <Pressable onPress={() => router.push('/(auth)/signup')}>
        <Text style={styles.signupText}>
          Don’t have an account? <Text style={styles.signupBold}>Sign Up</Text>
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
  forgot: {
    textAlign: 'right',
    color: '#ff4d6d',
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#ff4d6d',
    padding: 14,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 16,
  },
  signupText: {
    marginTop: 20,
    textAlign: 'center',
    color: '#555',
  },
  signupBold: {
    color: '#ff4d6d',
    fontWeight: '600',
  },
});
