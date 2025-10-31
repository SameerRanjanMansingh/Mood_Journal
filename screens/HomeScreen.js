import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import JournalEntry from '../components/JournalEntry';

export default function HomeScreen({ navigation }) {
  const [username, setUsername] = useState('Friend');
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const u = await AsyncStorage.getItem('@vibe_username');
        if (u) setUsername(u);
        const raw = await AsyncStorage.getItem('@vibe_entries');
        setEntries(raw ? JSON.parse(raw) : []);
      } catch (e) {
        setEntries([]);
      }
    }
    const unsub = navigation.addListener ? navigation.addListener('focus', load) : undefined;
    load();
    return () => unsub && unsub();
  }, [navigation]);

  const addEntry = async (entry) => {
    const newList = [entry, ...entries];
    setEntries(newList);
    await AsyncStorage.setItem('@vibe_entries', JSON.stringify(newList));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Hi, {username} 👋</Text>
      <JournalEntry onSave={addEntry} />
      <View style={{ height: 12 }} />
      <Button title="Open Dashboard" onPress={() => navigation.navigate('Dashboard')} />
      <Text style={styles.sectionTitle}>Recent Entries</Text>
      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.entry}>
            <Text style={styles.entryText}>{item.text}</Text>
            <Text style={styles.entryMeta}>Sentiment: {item.sentiment} ({Math.round(item.confidence * 100)}%)</Text>
            <Text style={styles.entryMetaSmall}>{new Date(item.createdAt).toLocaleString()}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={{ color: '#666' }}>No entries yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  greeting: { fontSize: 20, marginBottom: 8 },
  sectionTitle: { marginTop: 16, fontSize: 16, marginBottom: 8 },
  entry: { padding: 12, borderWidth: 1, borderColor: '#eee', borderRadius: 8, marginBottom: 10 },
  entryText: { marginBottom: 8 },
  entryMeta: { color: '#333', fontWeight: '600' },
  entryMetaSmall: { color: '#666', fontSize: 12, marginTop: 4 }
});