
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ChartAnalysisResult, UploadState, MexcTickerData, SavedSignal, StrategySettings, PricingTier, LearningContext, NeuralOptimization } from './types';
import { analyzeChartImage, initializeChat, retrainModel } from './services/geminiService';
import { getMexcTicker } from './services/mexcService';
import { connectSentimentStream, subscribeToSentiment, disconnectSentimentStream } from './services/sentimentService';
import { 
  UploadCloud, Activity, TrendingUp, AlertTriangle, Zap, X, RefreshCw, LayoutDashboard, Settings, Layers, Mic, MicOff, Check, Link2, Globe, Sliders, Play, Menu, ChevronDown, Wifi, BrainCircuit
} from 'lucide-react';
import SentimentGauge from './components/SentimentGauge';
import TrendStrengthChart from './components/TrendStrengthChart';
import TradeSetupCard from './components/TradeSetupCard';
import LiveMexcData from './components/LiveMexcData';
import StrategyBuilder from './components/StrategyBuilder';
import OnChainCard from './components/OnChainCard';
import AIChat from './components/AIChat';
import AdvancedAnalysisCard from './components/AdvancedAnalysisCard';
import QuantumPredictionCard from './components/QuantumPredictionCard';

// --- Top Navigation ---
const TopNav: React.FC<{ 
  userTier: PricingTier; 
  onUpgrade: () => void;
  onOpenStrategy: () => void;
  isListening: boolean;
  onVoiceToggle: () => void;
  neuralState: NeuralOptimization;
}> = ({ userTier, onUpgrade, onOpenStrategy, isListening, onVoiceToggle, neuralState }) => (
  <header className="fixed top-0 left-0 right-0 bg-[#0B1120]/90 backdrop-blur-md border-b border-slate-800 h-16 z-40 flex items-center justify-between px-4 md:px-8">
     <div className="flex items-center gap-2">
        <div className="bg-gradient-to-tr from-emerald-500 to-cyan-600 p-2 rounded-lg shadow-lg shadow-emerald-500/20">
            <Globe className="text-white w-5 h-5" />
        </div>
        <div className="hidden md:block">
            <h1 className="text-lg font-bold text-white tracking-tight">Trade<span className="text-emerald-400">Intel</span></h1>
            {neuralState.status === 'Optimized' ? (
                <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    <BrainCircuit className="w-3 h-3 text-emerald-500" /> 
                    <span>Neural Net: {neuralState.version}</span>
                </div>
            ) : (
                <div className="flex items-center gap-1 text-[10px] text-yellow-400 animate-pulse">
                     <RefreshCw className="w-3 h-3 animate-spin" />
                     <span>Retraining...</span>
                </div>
            )}
        </div>
     </div>

     <div className="flex items-center gap-3">
        {/* Voice Command Button */}
        <button 
            onClick={onVoiceToggle}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all text-sm font-medium ${
                isListening 
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500 animate-pulse' 
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-emerald-500 hover:text-emerald-400'
            }`}
        >
            {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            <span className="hidden sm:inline">{isListening ? 'Listening...' : 'Voice Cmd'}</span>
        </button>

        {/* Strategy Button */}
        <button 
           onClick={onOpenStrategy}
           className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-colors text-sm font-medium"
        >
           <Sliders className="w-4 h-4" />
           <span className="hidden sm:inline">Strategy</span>
        </button>

        {/* Pricing/Tier Button */}
        <button 
           onClick={onUpgrade}
           className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-bold text-sm shadow-lg hover:brightness-110 transition-all"
        >
           <Zap className="w-4 h-4 text-yellow-300" />
           <span className="hidden sm:inline">{userTier === 'Free' ? 'Upgrade' : userTier}</span>
        </button>
     </div>
  </header>
);

// --- Pricing Modal ---
const PricingModal: React.FC<{ onClose: () => void; onSelect: (t: PricingTier) => void }> = ({ onClose, onSelect }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in p-4">
     <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-6xl w-full max-h-[90vh] overflow-y-auto p-8 relative shadow-2xl">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition-colors">
           <X className="w-6 h-6 text-slate-400" />
        </button>
        <div className="text-center mb-10">
           <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">Choose Your Intelligence Level</h2>
           <p className="text-slate-400">Unlock universal asset features and higher limits.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
           <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 flex flex-col hover:border-slate-600 transition-colors">
             <h3 className="text-xl font-bold text-white">Free</h3>
             <div className="text-3xl font-bold text-white mt-2 mb-6">$0</div>
             <ul className="text-sm text-slate-400 space-y-2 mb-6 flex-1">
                <li>• Basic Crypto Scan</li>
                <li>• Standard Indicators</li>
                <li>• Limited Searches</li>
             </ul>
             <button onClick={() => { onSelect('Free'); onClose(); }} className="w-full py-3 rounded-xl border border-slate-600 text-white hover:bg-slate-800">Select Free</button>
           </div>
           
           <div className="bg-slate-800 border-2 border-emerald-500 rounded-2xl p-6 flex flex-col transform hover:scale-105 transition-transform">
             <h3 className="text-xl font-bold text-white">Pro Trader</h3>
             <div className="text-3xl font-bold text-white mt-2 mb-6">$29</div>
             <ul className="text-sm text-slate-400 space-y-2 mb-6 flex-1">
                <li className="text-white">• Universal Assets (Stocks/Forex)</li>
                <li>• Virtual Indicator Engine</li>
                <li>• 5 Active Indicators</li>
             </ul>
             <button onClick={() => { onSelect('Pro'); onClose(); }} className="w-full py-3 rounded-xl bg-emerald-500 text-white font-bold hover:bg-emerald-400">Select Pro</button>
           </div>
           
           <div className="bg-gradient-to-br from-indigo-900 to-slate-900 border border-indigo-500/50 rounded-2xl p-6 flex flex-col transform hover:scale-105 transition-transform relative overflow-hidden">
             <div className="absolute top-0 right-0 bg-indigo-600 text-xs font-bold px-3 py-1 rounded-bl-xl text-white">RECOMMENDED</div>
             <h3 className="text-xl font-bold text-white">Elite</h3>
             <div className="text-3xl font-bold text-white mt-2 mb-6">$99</div>
             <ul className="text-sm text-slate-300 space-y-2 mb-6 flex-1">
                <li className="text-indigo-300 font-bold">• Quantum Scenarios</li>
                <li>• Deep "God Mode" Scan</li>
                <li>• Full Risk Governance</li>
                <li>• Priority Support</li>
             </ul>
             <button onClick={() => { onSelect('Elite'); onClose(); }} className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-500 shadow-lg shadow-indigo-500/20">Get Elite</button>
           </div>
           
           <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 flex flex-col hover:border-slate-600 transition-colors">
             <h3 className="text-xl font-bold text-white">Enterprise</h3>
             <div className="text-2xl font-bold text-slate-300 mt-2 mb-6">Custom</div>
             <ul className="text-sm text-slate-400 space-y-2 mb-6 flex-1">
                <li>• API Access</li>
                <li>• White Labeling</li>
                <li>• Custom Strategy Logic</li>
             </ul>
             <button onClick={() => { onSelect('Enterprise'); onClose(); }} className="w-full py-3 rounded-xl border border-slate-500 text-slate-300 hover:bg-slate-800">Contact Sales</button>
           </div>
        </div>
     </div>
  </div>
);

// --- Analysis Results View ---
const AnalysisResultsView: React.FC<{ 
  result: ChartAnalysisResult; 
  onReset: () => void; 
  mexcData: MexcTickerData | null; 
  loadingMexc: boolean;
  onRefreshMexc: () => void;
  onSaveToJournal: () => void;
  onFeedback: (type: 'up' | 'down') => void;
}> = ({ result, onReset, mexcData, loadingMexc, onRefreshMexc, onSaveToJournal, onFeedback }) => {
  
  const [liveSentiment, setLiveSentiment] = useState(result.sentimentAnalysis?.score || 50);

  useEffect(() => {
    connectSentimentStream(result.sentimentAnalysis?.score || 50);
    const unsubscribe = subscribeToSentiment((data) => setLiveSentiment(data.score));
    return () => { unsubscribe(); disconnectSentimentStream(); };
  }, [result]);
  
  // Auto-scroll to top when result appears
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [result]);

  if (!result) return null;

  // IMPORTANT: We treat "Neutral" as a valid state (Wait Mode), not a rejection.
  // Rejection is only for SCAMS or CRITICAL RISK where NO analysis is possible.
  const isNeutral = result.tradingSignal?.direction === 'Neutral' || result.tradingSignal?.direction === 'NO_TRADE';
  const rejectedByGovernance = result.riskGovernance && !result.riskGovernance.canTrade && !isNeutral;
  
  const overallTrend = result.trendAnalysis.direction; 
  
  const displayPrice = mexcData?.price || result.aiDerivedPrice?.replace(/[^0-9.]/g, '');
  const displayTickerData = mexcData || (result.aiDerivedPrice ? {
      symbol: result.detectedSymbol,
      price: result.aiDerivedPrice.replace(/[^0-9.]/g, ''),
      priceChangePercent: '0.00',
      highPrice: '0',
      lowPrice: '0',
      volume: 'N/A'
  } as MexcTickerData : null);

  return (
    <div className="animate-fade-in space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-2">
            <Activity className="text-emerald-500" /> 
            {result.detectedSymbol || 'Unknown Asset'} Intelligence Report
          </h2>
          <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] bg-slate-700 px-2 py-0.5 rounded text-white font-bold uppercase">{result.assetClass} Mode</span>
              {result.sources && result.sources.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <span className="text-[10px] text-slate-500 uppercase font-bold flex items-center gap-1">
                    <Check className="w-3 h-3 text-emerald-500" /> Verified Sources:
                  </span>
                  {result.sources.slice(0, 3).map((source, i) => (
                    <a key={i} href={source.uri} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[10px] text-cyan-400 hover:underline bg-cyan-950/30 px-2 py-0.5 rounded border border-cyan-900 truncate max-w-[150px]">
                      <Link2 className="w-3 h-3" /> {source.title.substring(0, 15)}...
                    </a>
                  ))}
                </div>
              )}
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={onRefreshMexc} className="btn-secondary bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700 px-4 py-2 rounded-lg flex items-center gap-2 text-sm">
            <RefreshCw className={`w-4 h-4 ${loadingMexc ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button onClick={onReset} className="btn-secondary bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border-rose-500/20 px-4 py-2 rounded-lg flex items-center gap-2 text-sm">
            <X className="w-4 h-4" /> Close
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-12">
          <LiveMexcData data={displayTickerData} symbol={result.detectedSymbol || 'Unknown'} isLoading={loadingMexc} trend={overallTrend} />
        </div>

        <div className="lg:col-span-8">
           {rejectedByGovernance ? (
             <div className="p-8 bg-rose-900/20 rounded-2xl border border-rose-500/40 text-center animate-fade-in">
                <div className="w-16 h-16 bg-rose-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                   <AlertTriangle className="w-8 h-8 text-rose-500" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Trade Rejected by Risk Governance</h3>
                <p className="text-rose-300 font-mono mb-6">"{result.riskGovernance.rejectionReason || 'Unacceptable trade: probability failure outweighs reward.'}"</p>
                <div className="grid grid-cols-3 gap-4 max-w-md mx-auto text-sm">
                   <div className="bg-rose-950/30 p-2 rounded border border-rose-500/20"><span className="block text-rose-400 text-[10px] uppercase font-bold">Volatility Threat</span><span className="text-white font-bold">{result.riskGovernance.volatilityThreat}</span></div>
                   <div className="bg-rose-950/30 p-2 rounded border border-rose-500/20"><span className="block text-rose-400 text-[10px] uppercase font-bold">Liquidity Risk</span><span className="text-white font-bold">{result.riskGovernance.liquidityRisk}</span></div>
                   <div className="bg-rose-950/30 p-2 rounded border border-rose-500/20"><span className="block text-rose-400 text-[10px] uppercase font-bold">Stop Loss Vuln.</span><span className="text-white font-bold">{result.riskGovernance.stopLossVulnerability}</span></div>
                </div>
             </div>
           ) : result.tradingSignal ? (
             <TradeSetupCard 
               signal={result.tradingSignal} 
               livePrice={displayPrice ? parseFloat(displayPrice) : undefined}
               onSave={onSaveToJournal}
               backtest={result.backtestSimulation}
               psychology={result.marketPsychology}
               riskGovernance={result.riskGovernance}
               activeIndicators={result.activeIndicators}
               positionSizing={result.positionSizing}
               symbol={result.detectedSymbol}
               assetClass={result.assetClass}
               macro={result.macroAnalysis}
               onFeedback={onFeedback}
             />
           ) : (
             <div className="p-8 bg-slate-800 rounded-2xl border border-slate-700 text-center">
                <AlertTriangle className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                <h3 className="text-white font-bold">No Signal Generated</h3>
                <p className="text-slate-400 text-sm">The Intelligence Engine could not determine a high-probability setup.</p>
             </div>
           )}
        </div>

        <div className="lg:col-span-4 space-y-6">
           <div className="bg-slate-800/60 rounded-2xl border border-slate-700 p-6 flex flex-col relative overflow-hidden">
              <h3 className="text-slate-300 font-medium mb-4 flex items-center gap-2 self-start">
                <Zap className="w-4 h-4 text-yellow-400" /> Real-Time Sentiment
                <span className="flex items-center gap-1 text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 rounded"><Wifi className="w-3 h-3"/> VERIFIED</span>
              </h3>
              <div className="w-full flex justify-center">
                  <SentimentGauge score={liveSentiment} />
              </div>
              <div className="mt-4 w-full space-y-2">
                 {(result.sentimentAnalysis?.keyFactors || []).slice(0, 3).map((factor, i) => (
                   <div key={i} className="text-xs text-slate-400 bg-slate-900/50 p-2 rounded border border-slate-700/50">• {factor}</div>
                 ))}
              </div>
           </div>

           <div className="bg-slate-800/60 rounded-2xl border border-slate-700 p-6">
              <div className="flex justify-between items-center mb-4">
                 <h3 className="text-slate-300 font-medium flex items-center gap-2">
                   <TrendingUp className="w-4 h-4 text-blue-400" /> Trend Strength
                 </h3>
                 <span className="text-xs font-bold text-slate-400">{result.trendAnalysis?.direction || 'Neutral'}</span>
              </div>
              <TrendStrengthChart strength={result.trendAnalysis?.strength || 0} direction={result.trendAnalysis?.direction || 'Neutral'} />
           </div>
        </div>

        {result.quantumScenarios && (
            <div className="lg:col-span-12">
                <QuantumPredictionCard scenarios={result.quantumScenarios} />
            </div>
        )}

        {result.onChainData && result.securityScan && (
          <div className="lg:col-span-12">
             <OnChainCard 
               onChain={result.onChainData} 
               security={result.securityScan} 
               gas={result.gasAnalytics}
               arbitrage={result.arbitrage}
               assetClass={result.assetClass} // Pass Asset Class for Dynamic UI
             />
          </div>
        )}

        {result.advancedPatterns && result.macroAnalysis && (
          <div className="lg:col-span-12">
             <AdvancedAnalysisCard patterns={result.advancedPatterns} macro={result.macroAnalysis} />
          </div>
        )}
      </div>
    </div>
  );
};

// --- Main App ---
const App: React.FC = () => {
  const [showPricing, setShowPricing] = useState(false);
  const [showStrategy, setShowStrategy] = useState(false);
  const [userTier, setUserTier] = useState<PricingTier>('Free'); 
  const [strategySettings, setStrategySettings] = useState<StrategySettings>({
    riskTolerance: 'Moderate',
    preferredTimeframe: 'Day (1h-4h)',
    indicators: ['RSI', 'MACD', 'Order Blocks', 'Volume Profile'],
    useSmartMoney: true,
  });

  // --- Active Learning System ---
  const [learningContext, setLearningContext] = useState<LearningContext>({
      satisfactionScore: 80, // Default start
      recentFeedback: [],
      adaptationMode: 'Standard'
  });

  // --- NEURAL OPTIMIZATION (24/7 RETRAINING) ---
  const [neuralState, setNeuralState] = useState<NeuralOptimization>({
      lastRetrained: 0,
      version: 'v3.0.0',
      correctionRules: [],
      status: 'Stale'
  });

  // Load Saved Neural State
  useEffect(() => {
     const savedState = localStorage.getItem('neuralState');
     if (savedState) {
         setNeuralState(JSON.parse(savedState));
     }
  }, []);

  // 24/7 Loop Check: If last retrain was > 24h ago, trigger retraining
  useEffect(() => {
      const checkRetraining = async () => {
          const now = Date.now();
          const oneDay = 24 * 60 * 60 * 1000;
          if (now - neuralState.lastRetrained > oneDay) {
              console.log("Triggering 24/7 Neural Retraining...");
              setNeuralState(prev => ({ ...prev, status: 'Retraining' }));
              
              try {
                  const optimizedState = await retrainModel(neuralState.version);
                  setNeuralState(optimizedState);
                  localStorage.setItem('neuralState', JSON.stringify(optimizedState));
                  console.log("Retraining Complete. Version:", optimizedState.version);
              } catch (e) {
                  console.error("Auto-Retraining Failed", e);
                  setNeuralState(prev => ({ ...prev, status: 'Stale' }));
              }
          }
      };
      
      checkRetraining();
      // Check every hour
      const interval = setInterval(checkRetraining, 60 * 60 * 1000); 
      return () => clearInterval(interval);
  }, [neuralState.lastRetrained, neuralState.version]);


  const [uploadState, setUploadState] = useState<UploadState>({ file: null, previewUrl: null, context: '' });
  const [analysisResult, setAnalysisResult] = useState<ChartAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mexcData, setMexcData] = useState<MexcTickerData | null>(null);
  const [loadingMexc, setLoadingMexc] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);
  
  const refreshIntervalRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Save/Load Journal for internal use
  const [history, setHistory] = useState<SavedSignal[]>([]);
  useEffect(() => {
    const saved = localStorage.getItem('signalJournal');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const saveToJournal = () => {
    if (!analysisResult?.tradingSignal) return;
    const newEntry: SavedSignal = { ...analysisResult, id: crypto.randomUUID(), timestamp: Date.now() };
    const updated = [newEntry, ...history];
    setHistory(updated);
    localStorage.setItem('signalJournal', JSON.stringify(updated));
  };

  useEffect(() => { if (analysisResult) initializeChat(analysisResult); }, [analysisResult]);

  const fetchMexcData = async (symbol: string) => {
    if (!symbol) return;
    setLoadingMexc(true);
    try { const data = await getMexcTicker(symbol); setMexcData(data); } catch (e) { console.warn(e); } finally { setLoadingMexc(false); }
  };

  useEffect(() => {
    if (analysisResult?.detectedSymbol) {
      fetchMexcData(analysisResult.detectedSymbol);
      refreshIntervalRef.current = window.setInterval(() => {
        if(analysisResult.detectedSymbol) getMexcTicker(analysisResult.detectedSymbol).then(d => d && setMexcData(d));
      }, 15000);
    }
    return () => { if (refreshIntervalRef.current) clearInterval(refreshIntervalRef.current); };
  }, [analysisResult?.detectedSymbol]);

  // --- REAL ANALYSIS EXECUTION ---
  const handleAnalyze = async () => {
    if (!uploadState.file) return;
    setIsLoading(true);
    setMexcData(null);
    try {
      const result = await analyzeChartImage(
          uploadState.file, 
          uploadState.context, 
          strategySettings, 
          userTier,
          learningContext,
          neuralState // Inject Neural Rules
      );
      setAnalysisResult(result);
    } catch (err: any) { 
        console.error(err);
        alert(err.message || "Analysis Failed"); 
    } finally { 
        setIsLoading(false); 
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      setUploadState({ file, previewUrl: URL.createObjectURL(file), context: uploadState.context });
    }
  };

  const resetAnalysis = () => {
    setAnalysisResult(null);
    setMexcData(null);
    setUploadState({ file: null, previewUrl: null, context: '' });
  };

  // --- FEEDBACK LOOP ---
  const handleFeedback = async (type: 'up' | 'down') => {
      const newHistory = [...learningContext.recentFeedback, type];
      let newScore = learningContext.satisfactionScore;
      let newMode = learningContext.adaptationMode;

      if (type === 'up') {
          newScore = Math.min(100, newScore + 5);
          newMode = 'Standard';
          setVoiceFeedback("Feedback Recorded: Accuracy Confirmed");
          setTimeout(() => setVoiceFeedback(null), 3000);
      } else {
          newScore = Math.max(0, newScore - 10);
          newMode = 'Correction';
          
          // Trigger Immediate Retraining
          setVoiceFeedback("Analyzing Failure... Retraining Model...");
          setNeuralState(prev => ({ ...prev, status: 'Retraining' }));
          
          try {
              // Add a small delay so UI updates before heavy await if sync (it's async though)
              const optimizedState = await retrainModel(neuralState.version);
              setNeuralState(optimizedState);
              localStorage.setItem('neuralState', JSON.stringify(optimizedState));
              
              setVoiceFeedback(`Model Updated to ${optimizedState.version}`);
              setTimeout(() => setVoiceFeedback(null), 4000);
          } catch (e) {
              console.error("Retraining failed", e);
              setNeuralState(prev => ({ ...prev, status: 'Stale' }));
              setVoiceFeedback("Retraining Error: Connection Failed");
          }
      }

      setLearningContext({
          satisfactionScore: newScore,
          recentFeedback: newHistory,
          adaptationMode: newMode
      });
  };

  const handleVoiceCommand = () => {
    if (isListening && recognitionRef.current) {
        recognitionRef.current.stop();
        setIsListening(false);
        setVoiceFeedback(null);
        return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Browser does not support Voice API. Try Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true; // Enable real-time feedback
    recognitionRef.current = recognition;

    recognition.onstart = () => {
        setIsListening(true);
        setVoiceFeedback("Listening...");
    };
    
    recognition.onend = () => {
        setIsListening(false);
        // Do not clear feedback immediately if it's an error or success message
        if (voiceFeedback === "Listening...") {
             setVoiceFeedback(null);
        }
    };

    recognition.onresult = (event: any) => {
      const result = event.results[event.resultIndex];
      const transcript = result[0].transcript.toLowerCase();
      
      // Update real-time feedback
      setVoiceFeedback(`Heard: "${transcript}"`);
      
      if (result.isFinal) {
          let matched = false;
          
          if (transcript.includes('analyze') || transcript.includes('scan') || transcript.includes('check')) {
              if (uploadState.file) {
                  handleAnalyze();
                  setVoiceFeedback("Executing Analysis...");
              } else {
                  setVoiceFeedback("Error: No Chart Uploaded");
                  // alert("Please upload a chart first."); 
              }
              matched = true;
          } 
          else if (transcript.includes('upgrade') || transcript.includes('elite') || transcript.includes('pricing')) {
              setShowPricing(true);
              setVoiceFeedback("Opening Pricing...");
              matched = true;
          } 
          else if (transcript.includes('settings') || transcript.includes('strategy')) {
              setShowStrategy(true);
              setVoiceFeedback("Opening Strategy...");
              matched = true;
          }
          else if (transcript.includes('reset') || transcript.includes('clear')) {
              resetAnalysis();
              setVoiceFeedback("Resetting System...");
              matched = true;
          }
          else if (transcript.includes('stop') || transcript.includes('cancel')) {
              recognition.stop();
              setVoiceFeedback("Cancelled");
              matched = true;
          }

          if (!matched) {
             setVoiceFeedback(`Unknown command: "${transcript}"`);
          } else {
             setTimeout(() => setVoiceFeedback(null), 2000); 
          }
          
          // Stop listening after final result
          recognition.stop();
          setIsListening(false);
      }
    };

    recognition.onerror = (event: any) => {
        setIsListening(false);
        if (event.error === 'not-allowed') {
            alert("Microphone access denied. Please allow microphone permissions.");
        } else {
            setVoiceFeedback(`Error: ${event.error}`);
        }
    };

    try { recognition.start(); } catch (e) { console.error(e); }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] font-sans text-slate-200 flex flex-col">
      <TopNav 
        userTier={userTier} 
        onUpgrade={() => setShowPricing(true)} 
        onOpenStrategy={() => setShowStrategy(true)}
        isListening={isListening}
        onVoiceToggle={handleVoiceCommand}
        neuralState={neuralState}
      />

      <main className="flex-1 mt-16 overflow-x-hidden">
        
        {/* VOICE HUD OVERLAY */}
        {isListening && (
           <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
              <div className="bg-slate-900 border border-emerald-500/50 rounded-2xl p-8 max-w-md w-full text-center relative shadow-[0_0_50px_rgba(16,185,129,0.2)]">
                  <div className="absolute top-4 right-4">
                       <button onClick={() => { if(recognitionRef.current) recognitionRef.current.stop(); setIsListening(false); }} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
                  </div>
                  
                  <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                      <Mic className="w-8 h-8 text-emerald-400" />
                  </div>
                  
                  <h3 className="text-2xl font-bold text-white mb-2">Listening...</h3>
                  <p className="text-emerald-400 font-mono mb-8 h-6">{voiceFeedback || "Say a command..."}</p>

                  <div className="grid grid-cols-1 gap-2 text-left">
                      <div className="p-3 bg-slate-800 rounded-lg border border-slate-700 flex items-center gap-3">
                          <Zap className="w-4 h-4 text-emerald-400" /> <span className="text-slate-300 font-mono text-sm">"Analyze Chart"</span>
                      </div>
                       <div className="p-3 bg-slate-800 rounded-lg border border-slate-700 flex items-center gap-3">
                          <Sliders className="w-4 h-4 text-emerald-400" /> <span className="text-slate-300 font-mono text-sm">"Open Strategy"</span>
                      </div>
                       <div className="p-3 bg-slate-800 rounded-lg border border-slate-700 flex items-center gap-3">
                          <LayoutDashboard className="w-4 h-4 text-emerald-400" /> <span className="text-slate-300 font-mono text-sm">"Upgrade Tier"</span>
                      </div>
                       <div className="p-3 bg-slate-800 rounded-lg border border-slate-700 flex items-center gap-3">
                          <RefreshCw className="w-4 h-4 text-emerald-400" /> <span className="text-slate-300 font-mono text-sm">"Reset Analysis"</span>
                      </div>
                  </div>
              </div>
           </div>
        )}

        {/* Small Toast Feedback (for success/error after modal closes) */}
        {!isListening && voiceFeedback && (
            <div className="fixed top-20 right-4 z-50 px-4 py-2 bg-slate-800 rounded-full text-sm text-white animate-fade-in border border-slate-600 shadow-xl backdrop-blur-md flex items-center gap-2">
                <Mic className="w-3 h-3 text-emerald-400" />
                {voiceFeedback}
            </div>
        )}

        {!analysisResult && !isLoading && (
            <div className="max-w-4xl mx-auto px-4 mt-12 md:mt-24 pb-12">
                <div className="text-center mb-12 animate-fade-in">
                <div className="inline-block px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-4">
                    Global Trade Intelligence {neuralState.version}
                </div>
                <h1 className="text-4xl md:text-7xl font-bold text-white mb-6 tracking-tight leading-tight">
                    Universal Logic.<br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500">Zero Guesswork.</span>
                </h1>
                <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
                    Upload any chart. The Engine calculates hidden indicators, verifies data via live web search, and backtests patterns instantly.
                </p>
                </div>

                <div 
                    className="bg-slate-800/30 border-2 border-dashed border-slate-700 hover:border-emerald-500/50 rounded-3xl p-12 text-center cursor-pointer transition-all group relative overflow-hidden max-w-2xl mx-auto" 
                    onClick={() => fileInputRef.current?.click()}
                >
                <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*" />
                {uploadState.previewUrl ? (
                    <img src={uploadState.previewUrl} className="max-h-64 mx-auto rounded-lg shadow-2xl" />
                ) : (
                    <div className="relative z-10">
                    <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform shadow-xl">
                        <UploadCloud className="w-10 h-10 text-emerald-400" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Upload Chart Image</h3>
                    <p className="text-slate-500">Supports Crypto, Stocks, Forex, and Commodities.</p>
                    </div>
                )}
                </div>

                {uploadState.file && (
                <div className="mt-8 flex justify-center animate-fade-in">
                    <button onClick={handleAnalyze} className="bg-emerald-500 hover:bg-emerald-400 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg shadow-emerald-500/20 flex items-center gap-2 hover:scale-105 transition-transform">
                    <Zap className="w-5 h-5" /> Execute Intelligence Scan
                    </button>
                </div>
                )}
            </div>
        )}

        {isLoading && (
            <div className="flex flex-col items-center justify-center h-[70vh]">
                <div className="relative w-32 h-32">
                <div className="absolute inset-0 border-t-4 border-emerald-500 rounded-full animate-spin"></div>
                <div className="absolute inset-4 border-t-4 border-cyan-500 rounded-full animate-spin-slow"></div>
                </div>
                <h2 className="text-2xl font-bold text-white mt-8">Analyzing Market Structure...</h2>
                <p className="text-slate-400 mt-2">Calculating Virtual Indicators & Verifying Live Data</p>
                <div className="mt-4 flex gap-2">
                    <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400 animate-pulse">Scanning Pixels...</span>
                    <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400 animate-pulse delay-150">Fetching Price...</span>
                    <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400 animate-pulse delay-300">Deep Search...</span>
                </div>
                {neuralState.status === 'Optimized' && (
                    <div className="mt-8 p-3 bg-slate-900/50 rounded-lg border border-emerald-500/20 max-w-sm text-center">
                        <span className="text-[10px] text-emerald-400 uppercase font-bold block mb-1">Applying Neural Weights ({neuralState.version})</span>
                        <p className="text-xs text-slate-400 italic">"{neuralState.correctionRules[0]}"</p>
                    </div>
                )}
            </div>
        )}

        {analysisResult && (
            <AnalysisResultsView 
                result={analysisResult} 
                onReset={resetAnalysis} 
                mexcData={mexcData} 
                loadingMexc={loadingMexc}
                onRefreshMexc={() => analysisResult.detectedSymbol && fetchMexcData(analysisResult.detectedSymbol)}
                onSaveToJournal={saveToJournal}
                onFeedback={handleFeedback}
            />
        )}

        {/* Modals & Chat */}
        {showStrategy && (
            <StrategyBuilder 
                settings={strategySettings} 
                onUpdate={setStrategySettings} 
                onClose={() => setShowStrategy(false)} 
            />
        )}
        
        {showPricing && <PricingModal onClose={() => setShowPricing(false)} onSelect={(tier) => setUserTier(tier)} />}
        
        {analysisResult && <AIChat />}

      </main>
    </div>
  );
};

export default App;
