
export type AssetClass = 'Crypto' | 'Stock' | 'Forex' | 'Commodity';

export interface TradingSignal {
  direction: 'Long' | 'Short' | 'Neutral' | 'NO_TRADE';
  setupType: string;
  entryPrice: string;
  stopLoss: string;
  takeProfit1: string;
  takeProfit2: string;
  riskRewardRatio: string;
  reasoning: string | string[]; // Updated to allow array for safer JSON parsing
  confidenceScore: number; // 0-100
  tradeStyle: 'Scalp' | 'Day Trade' | 'Swing' | 'Position';
  riskScore: number; // 1-10 (10 is highest risk)
}

export interface IndicatorSignal {
  name: string;
  status: 'Active' | 'Ignored';
  signal: 'Bullish' | 'Bearish' | 'Neutral';
  weight: number; // 0-100 impact
  reason: string; // Why it was used or ignored
}

export interface RiskGovernance {
  volatilityThreat: 'Safe' | 'Moderate' | 'Extreme';
  liquidityRisk: 'High' | 'Medium' | 'Low';
  stopLossVulnerability: 'Low' | 'High';
  marketRegime: 'Trending' | 'Ranging' | 'Choppy';
  canTrade: boolean;
  rejectionReason?: string;
}

export interface PositionSizing {
  suggestedLotSize: string; // e.g., "0.5 Lots" or "1500 UNITS"
  riskAmount: string; // e.g., "$50.00"
  percentageOfPortfolio: string; // e.g., "2%"
  leverageRecommendation: string; // e.g., "5x" or "Spot"
}

export interface MexcTickerData {
  symbol: string;
  price: string;
  priceChangePercent: string;
  highPrice: string;
  lowPrice: string;
  volume: string;
}

export interface OnChainData {
  whaleActivity: 'Accumulation' | 'Distribution' | 'Neutral';
  walletInflow: string; // e.g. "+500 BTC" or "Inst. Net Buy"
  transactionVolume: 'Low' | 'Medium' | 'High' | 'Extreme';
  holderSentiment: string;
}

export interface SecurityScan {
  scamScore: number; // 0-100 (100 is scam)
  contractAudit: string;
  liquidityLock: boolean;
  honeyPotRisk: 'Low' | 'Medium' | 'High';
}

export interface GasAnalytics {
  estimatedGwei: string; // Used as generic "Fee/Spread" field for non-crypto
  networkCongestion: 'Low' | 'Medium' | 'High';
  optimizationTip: string;
}

export interface ArbitrageSignal {
  opportunity: boolean;
  exchangeSpread: string; // e.g. "Binance +0.5%"
  potentialProfit: string;
}

export interface BacktestSimulation {
  winRate: number; // e.g. 78
  profitFactor: number; // e.g. 2.5
  maxDrawdown: number; // e.g. 12
  totalTradesSimulated: number;
}

export interface MarketPsychology {
  fearGreedIndex: number; // 0-100
  socialVolume: 'Low' | 'Normal' | 'High' | 'Viral';
  dominantEmotion: 'Panic' | 'Fear' | 'Neutral' | 'Greed' | 'Euphoria';
  sentimentManipulation: boolean; // True if whales are faking retail emotion
}

export interface AdvancedPatterns {
  elliottWave: {
    currentWave: string;
    cycle: string;
    nextMove: string;
  };
  harmonicPattern: {
    detected: boolean;
    name: string;
    completionZone: string;
  };
  geometricSetup: {
    name: string; // e.g. "Wyckoff Accumulation Phase B", "Wolfe Wave", "Diamond Top"
    confidence: number;
    description: string;
  };
}

export interface MacroAnalysis {
  newsImpact: {
    sentiment: 'Bullish' | 'Bearish' | 'Neutral';
    summary: string;
  };
  correlations: {
    asset: string;
    relationship: string;
    coefficient: number;
  }[];
}

export interface QuantumScenario {
  type: 'Bull' | 'Bear' | 'Crab';
  probability: number; // 0-100
  priceTarget: string;
  condition: string;
  catalyst: string;
}

export interface ChartAnalysisResult {
  assetClass: AssetClass; // NEW: Detects Stock/Forex/Crypto
  aiDerivedPrice?: string; // NEW: Fallback price if API fails
  detectedSymbol: string; // e.g. "BTCUSDT" or "AAPL"
  patternRecognition: {
    patterns: string[];
    description: string;
    confidence: number; // 0-100
  };
  trendAnalysis: {
    direction: 'Bullish' | 'Bearish' | 'Neutral';
    strength: number; // 0-100
    description: string;
  };
  
  activeIndicators: IndicatorSignal[];
  riskGovernance: RiskGovernance;
  positionSizing: PositionSizing;
  
  technicalIndicators: { // Kept for backward compat
     summary: string;
  };

  onChainData: OnChainData;
  securityScan: SecurityScan;
  gasAnalytics: GasAnalytics;
  arbitrage: ArbitrageSignal;
  backtestSimulation: BacktestSimulation;
  marketPsychology: MarketPsychology;
  advancedPatterns?: AdvancedPatterns;
  macroAnalysis?: MacroAnalysis;
  quantumScenarios?: QuantumScenario[];
  sentimentAnalysis: {
    score: number; // 0-100 (0 bearish, 100 bullish)
    verdict: string;
    keyFactors: string[];
  };
  prediction: {
    shortTerm: string;
    riskLevel: 'Low' | 'Medium' | 'High';
  };
  tradingSignal: TradingSignal;
  
  // Source verification
  sources?: { title: string; uri: string }[];
}

export interface SavedSignal extends ChartAnalysisResult {
  id: string;
  timestamp: number;
  imageUrl?: string; // Optional storage of preview URL
}

export interface UploadState {
  file: File | null;
  previewUrl: string | null;
  context: string;
}

export interface StrategySettings {
  riskTolerance: 'Conservative' | 'Moderate' | 'Aggressive' | 'Degen';
  preferredTimeframe: 'Scalp (1m-15m)' | 'Day (1h-4h)' | 'Swing (Daily)';
  indicators: string[]; // e.g. ['RSI', 'MACD', 'OrderBlocks']
  useSmartMoney: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  timestamp: number;
}

export type PricingTier = 'Free' | 'Pro' | 'Elite' | 'Enterprise';

export interface LearningContext {
  satisfactionScore: number; // 0-100, determines if AI needs to 'retrain' (adapt strategy)
  recentFeedback: ('up' | 'down')[];
  adaptationMode: 'Standard' | 'Correction' | 'Aggressive Learning';
}

// NEW: Self-Optimization State
export interface NeuralOptimization {
  lastRetrained: number; // Timestamp
  version: string; // e.g. "v3.2.1"
  correctionRules: string[]; // List of AI-generated rules based on recent market data
  status: 'Optimized' | 'Retraining' | 'Stale';
}
