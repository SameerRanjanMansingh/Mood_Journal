import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DashboardScreen() {
  const [stats, setStats] = useState({ total: 0, positive: 0, negative: 0, neutral: 0 });

  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem('@vibe_entries');
      const entries = raw ? JSON.parse(raw) : [];
      const total = entries.length;
      const pos = entries.filter(e => e.sentiment === 'POSITIVE').length;
      const neg = entries.filter(e => e.sentiment === 'NEGATIVE').length;
      const neu = entries.filter(e => e.sentiment === 'NEUTRAL').length;
      setStats({ total, positive: pos, negative: neg, neutral: neu });
    })();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dashboard</Text>
      <Text style={styles.stat}>Total entries: {stats.total}</Text>
      <Text style={styles.stat}>Positive: {stats.positive}</Text>
      <Text style={styles.stat}>Negative: {stats.negative}</Text>
      <Text style={styles.stat}>Neutral: {stats.neutral}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, marginBottom: 12 },
  stat: { fontSize: 16, marginBottom: 6 }
});