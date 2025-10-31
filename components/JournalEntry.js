import React, { useState } from 'react';
import { View, TextInput, Button, Text, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import { analyzeSentiment } from '../services/huggingface';

// Simple id generator
function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export default function JournalEntry({ onSave }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  async function handleAnalyzeAndSave() {
    if (!text.trim()) {
      Alert.alert('Empty', 'Please write something before analyzing.');
      return;
    }
    setLoading(true);
    try {
      const res = await analyzeSentiment(text.trim());
      const entry = {
        id: makeId(),
        text: text.trim(),
        sentiment: res.label,
        confidence: res.score,
        createdAt: Date.now()
      };
      setLastResult(entry);
      onSave && onSave(entry);
      setText('');
    } catch (e) {
      console.error('Analyse error', e);
      Alert.alert('Error', 'Analysis failed. Check console.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="How are you feeling today? Write a short journal entry..."
        value={text}
        onChangeText={setText}
        style={styles.input}
        multiline
      />
      <Button title="Analyze & Save" onPress={handleAnalyzeAndSave} disabled={loading} />
      {loading && <ActivityIndicator style={{ marginTop: 8 }} />}
      {lastResult && (
        <View style={styles.result}>
          <Text style={{ fontWeight: '600' }}>Last result:</Text>
          <Text>Sentiment: {lastResult.sentiment} ({Math.round(lastResult.confidence * 100)}%)</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    borderRadius: 8,
    minHeight: 80,
    marginBottom: 8
  },
  result: {
    marginTop: 8,
    padding: 10,
    backgroundColor: '#f6f8fa',
    borderRadius: 6
  }
});