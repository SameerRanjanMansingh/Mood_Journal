// services/huggingface.js
import axios from 'axios';

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const POSITIVE_WORDS = ['happy','great','good','love','awesome','optimistic','better','improved','relaxed'];
const NEGATIVE_WORDS = ['sad','bad','terrible','hate','awful','anxious','stressful','unmotivated','stressed','angry','depressed','worried'];

function scoreTextByLexicon(text) {
  const lower = text.toLowerCase();
  let posCount = 0;
  let negCount = 0;

  for (const w of POSITIVE_WORDS) {
    const re = new RegExp(`\\b${escapeRegex(w)}\\b`, 'g');
    const m = lower.match(re);
    if (m) posCount += m.length;
  }
  for (const w of NEGATIVE_WORDS) {
    const re = new RegExp(`\\b${escapeRegex(w)}\\b`, 'g');
    const m = lower.match(re);
    if (m) negCount += m.length;
  }

  return { posCount, negCount };
}

/**
 * analyzeSentiment(text)
 * - Web: uses a safe local heuristic (no CORS / no API key exposure).
 * - Native/server: will call Hugging Face if HF_API_KEY is available.
 */
export async function analyzeSentiment(text) {
  if (!text || typeof text !== 'string') return { label: 'NEUTRAL', score: 0.75 };

  // Web (browser) -> use local heuristic
  if (typeof window !== 'undefined') {
    const { posCount, negCount } = scoreTextByLexicon(text);

    const total = posCount + negCount;
    if (total === 0) {
      // no matches -> fallback neutral
      return { label: 'NEUTRAL', score: 0.75 };
    }
    if (posCount > negCount) {
      const score = Math.min(0.99, posCount / total);
      return { label: 'POSITIVE', score };
    } else if (negCount > posCount) {
      const score = Math.min(0.99, negCount / total);
      return { label: 'NEGATIVE', score };
    } else {
      // equal counts -> neutral with lower confidence
      return { label: 'NEUTRAL', score: 0.6 };
    }
  }

  // Native/server: try calling Hugging Face (safe for non-browser)
  const HF_API_KEY = process.env.HF_API_KEY || '';
  if (!HF_API_KEY) {
    const { posCount, negCount } = scoreTextByLexicon(text);
    const total = posCount + negCount;
    if (total === 0) return { label: 'NEUTRAL', score: 0.75 };
    return posCount > negCount ? { label: 'POSITIVE', score: posCount / total } : { label: 'NEGATIVE', score: negCount / total };
  }

  try {
    const model = 'distilbert-base-uncased-finetuned-sst-2-english';
    const resp = await axios.post(
      `https://api-inference.huggingface.co/models/${model}`,
      { inputs: text },
      { headers: { Authorization: `Bearer ${HF_API_KEY}`, 'Content-Type': 'application/json' }, timeout: 20000 }
    );
    if (Array.isArray(resp.data) && resp.data.length > 0) {
      const top = resp.data.reduce((a, b) => (a.score > b.score ? a : b));
      return { label: top.label.toUpperCase(), score: top.score };
    }
    return { label: 'NEUTRAL', score: 0.75 };
  } catch (e) {
    console.error('HF request failed', e);
    return { label: 'NEUTRAL', score: 0.75 };
  }
}