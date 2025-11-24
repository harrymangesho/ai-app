
// Updated Sentiment Service: NO FAKE DATA.
// This service now just holds the state for the UI, but the value
// is pushed from the real Gemini analysis result, not a random interval.

type SentimentCallback = (data: { score: number; momentum: 'increasing' | 'decreasing' | 'stable' }) => void;

const listeners: SentimentCallback[] = [];

// Default to neutral until real analysis comes in
let currentScore = 50;

export const connectSentimentStream = (initialScore: number) => {
  currentScore = initialScore;
  // Immediately notify with the real score
  notifyListeners({ score: currentScore, momentum: 'stable' });
};

export const updateSentimentScore = (newScore: number) => {
    const momentum = newScore > currentScore ? 'increasing' : newScore < currentScore ? 'decreasing' : 'stable';
    currentScore = newScore;
    notifyListeners({ score: currentScore, momentum });
}

export const subscribeToSentiment = (callback: SentimentCallback) => {
  listeners.push(callback);
  // Send current value immediately on subscribe
  callback({ score: currentScore, momentum: 'stable' });
  return () => {
    const index = listeners.indexOf(callback);
    if (index > -1) listeners.splice(index, 1);
  };
};

export const disconnectSentimentStream = () => {
  // No-op now since we removed the interval
};

const notifyListeners = (data: { score: number; momentum: 'increasing' | 'decreasing' | 'stable' }) => {
  listeners.forEach(listener => listener(data));
};
