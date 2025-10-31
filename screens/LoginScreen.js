import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, KeyboardAvoidingView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LoginScreen({ navigation }) {
  const [username, setUsername] = useState('');

  async function handleLogin() {
    const name = (username || '').trim();
    if (!name) return navigation.replace('Home'); // allow guest
    await AsyncStorage.setItem('@vibe_username', name);
    navigation.replace('Home');
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <Text style={styles.title}>Vibe — Mood Journal</Text>
      <TextInput
        placeholder="Your name (optional)"
        value={username}
        onChangeText={setUsername}
        style={styles.input}
        autoCapitalize="words"
      />
      <Button title="Enter" onPress={handleLogin} />
      <View style={{ height: 8 }} />
      <Button title="Continue as Guest" onPress={() => navigation.replace('Home')} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center' },
  title: { fontSize: 24, marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 6, marginBottom: 12 }
});