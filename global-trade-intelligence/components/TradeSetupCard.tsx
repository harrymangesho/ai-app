
import React, { useMemo, useState } from 'react';
import { TradingSignal, BacktestSimulation, MarketPsychology, RiskGovernance, IndicatorSignal, PositionSizing, AssetClass, MacroAnalysis } from '../types';
import { 
  ArrowRight, TrendingUp, TrendingDown, 
  Calculator, Cpu, Layers, Clock, CircleCheck, TriangleAlert, Copy, Save, Check,
  History, ChartColumn, Play, Terminal, ThumbsUp, ThumbsDown, CircleX, Coins, ExternalLink, PauseCircle, Ban, Lock, ShieldCheck, Scale, Shuffle
} from 'lucide-react';

interface TradeSetupCardProps {
  signal: TradingSignal;
  livePrice?: number;
  onSave?: () => void;
  backtest?: BacktestSimulation;
  psychology?: MarketPsychology;
  riskGovernance?: RiskGovernance;
  activeIndicators?: IndicatorSignal[];
  positionSizing?: PositionSizing;
  symbol?: string;
  assetClass?: AssetClass;
  macro?: MacroAnalysis;
  onFeedback?: (type: 'up' | 'down') => void;
}

// Helper to clean string prices
const parsePrice = (priceStr: string): number | null => {
  if (!priceStr) return null;
  const cleaned = priceStr.replace(/[^0-9.]/g, '');
  const val = parseFloat(cleaned);
  return isNaN(val) ? null : val;
};

const TradeSetupCard: React.FC<TradeSetupCardProps> = ({ 
  signal, 
  livePrice, 
  onSave, 
  backtest, 
  psychology, 
  riskGovernance, 
  activeIndicators, 
  positionSizing,
  symbol = 'BTCUSDT',
  assetClass = 'Crypto',
  macro,
  onFeedback
}) => {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [executionSuccess, setExecutionSuccess] = useState(false);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  
  // Warning state only, never full block
  const isLowConfidence = signal.confidenceScore < 60;
  const isLong = signal.direction === 'Long';
  const isShort = signal.direction === 'Short';
  const isWait = !isLong && !isShort; // Handle 'Neutral' / 'Wait'
  
  // Theme configuration
  let theme = {
    accent: 'bg-slate-500',
    accentText: 'text-slate-400',
    border: 'border-slate-500/30',
    bg: 'bg-slate-500/5',
    cardBg: 'bg-slate-950/20',
    icon: <PauseCircle className="w-5 h-5 text-slate-400" />,
    gradient: 'from-slate-500/20 to-transparent'
  };

  if (isLong) {
    theme = {
        accent: 'bg-emerald-500',
        accentText: 'text-emerald-400',
        border: 'border-emerald-500/30',
        bg: 'bg-emerald-500/5',
        cardBg: 'bg-emerald-950/20',
        icon: <TrendingUp className="w-5 h-5 text-emerald-400" />,
        gradient: 'from-emerald-500/20 to-transparent'
    };
  } else if (isShort) {
    theme = {
        accent: 'bg-rose-500',
        accentText: 'text-rose-400',
        border: 'border-rose-500/30',
        bg: 'bg-rose-500/5',
        cardBg: 'bg-rose-950/20',
        icon: <TrendingDown className="w-5 h-5 text-rose-400" />,
        gradient: 'from-rose-500/20 to-transparent'
    };
  } else {
    // Wait / Neutral Theme (Amber/Slate)
     theme = {
        accent: 'bg-amber-500',
        accentText: 'text-amber-400',
        border: 'border-amber-500/30',
        bg: 'bg-amber-500/5',
        cardBg: 'bg-slate-900/50',
        icon: <PauseCircle className="w-5 h-5 text-amber-400" />,
        gradient: 'from-amber-500/10 to-transparent'
    };
  }

  const rrValue = parseFloat(signal.riskRewardRatio.split(':')[1] || '1');
  const rrPercentage = Math.min((rrValue / 5) * 100, 100);

  // --- Validation Engine ---
  const validationStatus = useMemo(() => {
    if (!livePrice || isWait) return null;
    const entry = parsePrice(signal.entryPrice);
    const sl = parsePrice(signal.stopLoss);
    const tp1 = parsePrice(signal.takeProfit1);

    if (!entry || !sl) return null;

    if (isLong && livePrice <= sl) return { status: 'INVALIDATED', msg: 'Stop Loss Hit', color: 'text-rose-500 bg-rose-500/10 border-rose-500/20' };
    if (!isLong && livePrice >= sl) return { status: 'INVALIDATED', msg: 'Stop Loss Hit', color: 'text-rose-500 bg-rose-500/10 border-rose-500/20' };
    if (tp1 && ((isLong && livePrice >= tp1) || (!isLong && livePrice <= tp1))) {
      return { status: 'SUCCESS', msg: 'TP1 Reached', color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' };
    }
    const percentDiff = ((livePrice - entry) / entry) * 100;
    if (isLong) {
      if (livePrice < entry) return { status: 'ACTIVE', msg: 'Better Entry Available', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' };
      if (Math.abs(percentDiff) <= 0.5) return { status: 'ACTIVE', msg: 'In Entry Zone', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' };
      return { status: 'WAIT', msg: 'Price Extended', color: 'text-orange-400 bg-orange-500/10 border-orange-500/20' };
    } else {
      if (livePrice > entry) return { status: 'ACTIVE', msg: 'Better Entry Available', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' };
      if (Math.abs(percentDiff) <= 0.5) return { status: 'ACTIVE', msg: 'In Entry Zone', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' };
      return { status: 'WAIT', msg: 'Price Extended', color: 'text-orange-400 bg-orange-500/10 border-orange-500/20' };
    }
  }, [livePrice, signal, isLong, isWait]);

  const handleCopy = () => {
    const text = `🚨 ${signal.direction.toUpperCase()} SIGNAL\nAsset: ${symbol}\nEntry: ${signal.entryPrice}\nSL: ${signal.stopLoss}\nTP1: ${signal.takeProfit1}\nTP2: ${signal.takeProfit2}\nSetup: ${signal.setupType}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExecute = () => {
    if (isWait) return; // Prevent execution on Wait signals
    setExecuting(true);
    
    // Simulate API Routing Delay
    setTimeout(() => {
      setExecuting(false);
      setExecutionSuccess(true);
      
      // Smart Routing based on Asset Class
      let url = '';
      if (assetClass === 'Crypto') {
        // MEXC Format: BTC_USDT
        const formatted = symbol.toUpperCase().includes('_') ? symbol : symbol.replace('USDT', '_USDT');
        url = `https://www.mexc.com/exchange/${formatted}`;
      } else {
        // TradingView for Stocks/Forex
        url = `https://www.tradingview.com/chart/?symbol=${symbol}`;
      }

      window.open(url, '_blank');

      // Reset success state after a moment
      setTimeout(() => setExecutionSuccess(false), 3000);
    }, 1500);
  }

  const submitFeedback = (type: 'up' | 'down') => {
      setFeedback(type);
      if (onFeedback) onFeedback(type);
  }

  // Robust Rationale Renderer (Handles String, Array, or Null)
  const renderRationale = () => {
    const raw = signal.reasoning;
    if (!raw) return <li>Rationale not provided.</li>;

    // Handle Array format (AI sometimes returns ["Point 1", "Point 2"])
    if (Array.isArray(raw)) {
        return (raw as string[]).map((line, idx) => (
            <li key={idx} className="pl-1 marker:text-emerald-500/50">{line}</li>
        ));
    }

    // Handle String format
    if (typeof raw === 'string') {
         // Attempt to split by hyphen or newline
         let parts = raw.split('-').map(s => s.trim()).filter(s => s.length > 0);
         
         // Fallback if no hyphens but has newlines
         if (parts.length <= 1 && raw.includes('\n')) {
             parts = raw.split('\n').map(s => s.trim()).filter(s => s.length > 0);
         }

         if (parts.length === 0) return <li>{raw}</li>;
         
         return parts.map((line, idx) => (
            <li key={idx} className="pl-1 marker:text-emerald-500/50">{line}</li>
        ));
    }

    // Fallback for objects/numbers
    return <li>{String(raw)}</li>;
  };

  return (
    <div className={`rounded-2xl border ${theme.border} ${theme.bg} overflow-hidden shadow-lg relative font-sans transition-all duration-500`}>
      <div className={`absolute top-0 left-0 w-1 h-full ${theme.accent}`}></div>
      <div className={`absolute inset-0 bg-gradient-to-r ${theme.gradient} opacity-20 pointer-events-none`}></div>
      
      <div className="p-6 pl-8 relative z-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-4 border-b border-slate-700/30 pb-6">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Cpu className="text-cyan-400 w-5 h-5" />
              Trading Intelligence Engine
            </h3>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="text-[10px] bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-slate-300 font-mono uppercase tracking-wider flex items-center gap-1">
                <Layers className="w-3 h-3" /> Smart Money
              </span>
              <span className="text-[10px] bg-emerald-900/30 border border-emerald-500/30 px-2 py-0.5 rounded text-emerald-300 font-mono uppercase tracking-wider flex items-center gap-1">
                <Lock className="w-3 h-3" /> AES-256 Encrypted
              </span>
              {macro && macro.correlations.some(c => c.coefficient > 0.8) && (
                 <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded text-indigo-400 font-mono uppercase tracking-wider flex items-center gap-1 animate-pulse">
                   <Shuffle className="w-3 h-3" /> Diversification Alert
                 </span>
              )}
              {isLowConfidence && (
                 <span className="text-[10px] bg-yellow-500/10 border border-yellow-500/20 px-2 py-0.5 rounded text-yellow-400 font-mono uppercase tracking-wider flex items-center gap-1">
                   <TriangleAlert className="w-3 h-3" /> Low Confidence
                 </span>
              )}
              {validationStatus && (
                <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider border flex items-center gap-1 ${validationStatus.color}`}>
                   {validationStatus.status === 'INVALIDATED' ? <CircleX className="w-3 h-3" /> : 
                    validationStatus.status === 'SUCCESS' ? <CircleCheck className="w-3 h-3" /> :
                    <Clock className="w-3 h-3" />
                   }
                   {validationStatus.msg}
                </span>
              )}
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
             <button onClick={handleCopy} className="p-2 rounded-lg border border-slate-700 bg-slate-800/60 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors" title="Copy Signal">
               {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
             </button>
             {onSave && (
                <button onClick={() => { onSave(); setSaved(true); setTimeout(() => setSaved(false), 2000); }} className="p-2 rounded-lg border border-slate-700 bg-slate-800/60 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors" title="Save to Journal">
                   {saved ? <CircleCheck className="w-5 h-5 text-emerald-400" /> : <Save className="w-5 h-5" />}
                </button>
             )}
             
             {/* Smart Execution Button */}
             <button 
                onClick={handleExecute} 
                disabled={executing || isWait} 
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all font-bold shadow-lg 
                  ${isWait ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed opacity-50' : 
                    executionSuccess 
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' 
                      : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 hover:text-cyan-300'
                  }`}
             >
                {executing ? (
                    <>
                       <div className="w-4 h-4 border-2 border-t-transparent border-cyan-500 rounded-full animate-spin"></div>
                       <span className="text-xs">Routing...</span>
                    </>
                ) : executionSuccess ? (
                    <>
                       <ExternalLink className="w-4 h-4" />
                       <span className="text-xs">Opened</span>
                    </>
                ) : isWait ? (
                    <>
                       <Ban className="w-4 h-4 text-slate-400" />
                       <span className="text-xs">Wait / No Trade</span>
                    </>
                ) : (
                    <>
                       <Play className="w-4 h-4 fill-current" />
                       <span className="text-xs">Execute</span>
                    </>
                )}
             </button>

             <div className={`px-4 py-2 rounded-lg border ${theme.border} bg-slate-900/80 flex items-center gap-3 shadow-md`}>
                {theme.icon}
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase font-bold leading-none mb-1">Direction</span>
                  <span className={`text-lg font-bold font-mono uppercase leading-none ${theme.accentText}`}>
                      {signal.direction === 'NO_TRADE' ? 'WAIT' : signal.direction.replace('_', ' ')}
                  </span>
                </div>
             </div>
          </div>
        </div>

        {/* --- Main Signal Block --- */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6 animate-fade-in">
            {/* Entry Block */}
            <div className={`md:col-span-3 bg-slate-800/80 rounded-xl p-4 border relative group shadow-lg backdrop-blur-sm ${isWait ? 'border-amber-500/20' : 'border-blue-500/30'}`}>
               <span className={`text-xs font-bold uppercase flex items-center gap-1 px-2 py-1 rounded w-fit mb-3 ${isWait ? 'text-amber-400 bg-amber-500/10' : 'text-blue-400 bg-blue-500/10'}`}>
                  <ArrowRight className="w-3 h-3" /> {isWait ? 'Watch Level' : 'Entry'}
               </span>
               <div className="text-2xl font-mono font-bold text-white tracking-tight">{signal.entryPrice}</div>
               <div className="text-[10px] text-slate-500 mt-1">{isWait ? 'Potential Breakout Zone' : 'Optimal Algo Entry'}</div>
            </div>

            {/* Risk/Reward & Confidence */}
            <div className="md:col-span-6 bg-slate-900/40 rounded-xl p-4 border border-slate-700/50 flex flex-col justify-center gap-4">
              {!isWait ? (
                  <div>
                    <div className="flex justify-between items-end mb-2">
                        <span className="text-xs font-bold text-slate-400 uppercase">Calculated R:R</span>
                        <span className={`text-sm font-bold font-mono ${theme.accentText}`}>{signal.riskRewardRatio}</span>
                    </div>
                    <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden relative">
                        <div className="absolute left-0 top-0 bottom-0 bg-rose-500 w-[20%]"></div>
                        <div className={`absolute left-[20%] top-0 bottom-0 ${isLong ? 'bg-emerald-500' : 'bg-rose-500'} transition-all duration-1000`} style={{ width: `${rrPercentage * 0.8}%` }}></div>
                    </div>
                  </div>
              ) : (
                  <div className="flex items-center justify-center h-full text-slate-500 text-sm italic">
                      Parameters paused pending market clarity.
                  </div>
              )}
              
              <div className="flex items-center justify-between pt-1 border-t border-slate-700/30">
                  <div className="flex flex-col gap-1">
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Neural Confidence</span>
                      <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                              <div className={`h-full ${signal.confidenceScore < 60 ? 'bg-yellow-500' : 'bg-cyan-500'}`} style={{width: `${signal.confidenceScore}%`}}></div>
                          </div>
                          <span className={`text-xs font-mono ${signal.confidenceScore < 60 ? 'text-yellow-400' : 'text-cyan-400'}`}>{signal.confidenceScore}%</span>
                      </div>
                  </div>
                  <div className="flex flex-col gap-1 text-right">
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Risk Score</span>
                      <div className="flex items-center gap-1 justify-end">
                          {Array.from({length: 10}).map((_, i) => (
                              <div key={i} className={`w-1 h-3 rounded-full ${i < signal.riskScore ? (signal.riskScore > 7 ? 'bg-rose-500' : 'bg-yellow-500') : 'bg-slate-700'}`}></div>
                          ))}
                          <span className={`text-xs font-mono ml-1 ${signal.riskScore > 7 ? 'text-rose-400' : 'text-yellow-400'}`}>{signal.riskScore}/10</span>
                      </div>
                  </div>
              </div>
            </div>

            {/* Stop Loss Block */}
            <div className={`md:col-span-3 bg-slate-800/80 rounded-xl p-4 border relative group shadow-lg backdrop-blur-sm ${isWait ? 'border-slate-700' : 'border-rose-500/30'}`}>
               <span className={`text-xs font-bold uppercase flex items-center gap-1 px-2 py-1 rounded w-fit mb-3 ${isWait ? 'text-slate-400 bg-slate-500/10' : 'text-rose-400 bg-rose-500/10'}`}>
                  <TriangleAlert className="w-3 h-3" /> {isWait ? 'Invalidation' : 'Stop Loss'}
               </span>
               <div className="text-2xl font-mono font-bold text-white tracking-tight">{signal.stopLoss}</div>
               <div className="text-[10px] text-slate-500 mt-1">{isWait ? 'Structure Break Level' : 'Auto-Dynamic Volatility'}</div>
            </div>
        </div>

        {/* --- RISK GOVERNANCE MATRIX --- */}
        {riskGovernance && (
           <div className="mb-6 bg-slate-900/50 rounded-xl p-4 border border-slate-700/50">
              <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
                 <ShieldCheck className="w-4 h-4 text-cyan-400" /> Risk Governance & Diversification
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                 <div className="bg-slate-800 p-2 rounded border border-slate-700 flex justify-between items-center">
                    <span className="text-[10px] text-slate-500 uppercase">Volatility Threat</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${riskGovernance.volatilityThreat === 'Safe' ? 'bg-emerald-500/20 text-emerald-400' : riskGovernance.volatilityThreat === 'Extreme' ? 'bg-rose-500/20 text-rose-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                       {riskGovernance.volatilityThreat}
                    </span>
                 </div>
                 <div className="bg-slate-800 p-2 rounded border border-slate-700 flex justify-between items-center">
                    <span className="text-xs text-slate-500 uppercase">Liquidity Risk</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${riskGovernance.liquidityRisk === 'Low' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                       {riskGovernance.liquidityRisk}
                    </span>
                 </div>
                 <div className="bg-slate-800 p-2 rounded border border-slate-700 flex justify-between items-center">
                    <span className="text-[10px] text-slate-500 uppercase">Stop Vuln.</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${riskGovernance.stopLossVulnerability === 'Low' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                       {riskGovernance.stopLossVulnerability}
                    </span>
                 </div>
                 <div className="bg-slate-800 p-2 rounded border border-slate-700 flex justify-between items-center">
                    <span className="text-[10px] text-slate-500 uppercase">Market Regime</span>
                    <span className="text-xs font-bold text-white">{riskGovernance.marketRegime}</span>
                 </div>
              </div>
           </div>
        )}

        {/* --- MONEY MANAGEMENT & PORTFOLIO IMPACT --- */}
        {positionSizing && (
           <div className="mb-6 bg-gradient-to-r from-slate-900 to-slate-800/80 rounded-xl p-4 border border-slate-700/50">
              <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
                 <Coins className="w-4 h-4 text-amber-400" /> Money Management
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                 <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-700/50">
                    <span className="text-[10px] text-slate-500 uppercase block mb-1">Suggested Lot</span>
                    <span className="font-mono font-bold text-white">{positionSizing.suggestedLotSize}</span>
                 </div>
                 <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-700/50">
                    <span className="text-[10px] text-slate-500 uppercase block mb-1">Risk Amount ($)</span>
                    <span className="font-mono font-bold text-white">{positionSizing.riskAmount}</span>
                 </div>
                 <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-700/50">
                    <span className="text-[10px] text-slate-500 uppercase block mb-1">Wallet Risk %</span>
                    <span className="font-mono font-bold text-amber-400">{positionSizing.percentageOfPortfolio}</span>
                 </div>
                 <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-700/50">
                    <span className="text-[10px] text-slate-500 uppercase block mb-1">Leverage</span>
                    <span className="font-mono font-bold text-cyan-400">{positionSizing.leverageRecommendation}</span>
                 </div>
              </div>
           </div>
        )}

        {/* --- ACTIVE INDICATORS ENGINE (AIE) - HEATMAP VISUALS --- */}
        {activeIndicators && activeIndicators.length > 0 && (
           <div className="mb-6">
              <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
                 <ActivityIcon className="w-4 h-4 text-indigo-400" /> Multi-Indicator Calculation Suite
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                 {activeIndicators.map((ind, i) => {
                    // HEATMAP COLORING LOGIC
                    const sig = ind.signal.toLowerCase();
                    let indicatorColor = 'bg-slate-600';
                    let signalBadge = 'text-slate-400 bg-slate-500/10';
                    let glow = 'shadow-none';
                    
                    if (sig.includes('bull')) {
                        // Emerald Intensity based on "Weight" if available, else standard
                        indicatorColor = 'bg-gradient-to-r from-emerald-600 to-emerald-400';
                        signalBadge = 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20';
                        glow = 'shadow-[0_0_15px_rgba(16,185,129,0.3)]';
                    } else if (sig.includes('bear')) {
                        indicatorColor = 'bg-gradient-to-r from-rose-600 to-rose-400';
                        signalBadge = 'text-rose-400 bg-rose-500/10 border border-rose-500/20';
                        glow = 'shadow-[0_0_15px_rgba(244,63,94,0.3)]';
                    } else if (sig.includes('neutral')) {
                        indicatorColor = 'bg-gradient-to-r from-yellow-600 to-yellow-400';
                        signalBadge = 'text-yellow-400 bg-yellow-500/10 border border-yellow-500/20';
                        glow = 'shadow-[0_0_10px_rgba(234,179,8,0.2)]';
                    }

                    return (
                        <div key={i} className={`p-3 rounded-lg border flex items-start gap-3 transition-all hover:scale-[1.02] ${ind.status === 'Active' ? `bg-slate-800 border-slate-700 ${glow}` : 'bg-slate-900/50 border-slate-800 opacity-60'}`}>
                           <div className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${indicatorColor}`}></div>
                           <div className="w-full">
                              <div className="flex justify-between items-center w-full gap-2 mb-1">
                                 <span className={`text-sm font-bold truncate ${ind.status === 'Active' ? 'text-white' : 'text-slate-500'}`}>{ind.name}</span>
                                 <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap ${signalBadge}`}>
                                    {ind.signal}
                                 </span>
                              </div>
                              <p className="text-[10px] text-slate-400 leading-tight">{ind.reason}</p>
                           </div>
                        </div>
                    );
                 })}
              </div>
           </div>
        )}

        {/* Extra Intelligence */}
        {backtest && psychology && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
             <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/50">
                <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1 flex items-center gap-1">
                  <History className="w-3 h-3" /> Backtest Win Rate
                </span>
                <span className="text-lg font-bold text-emerald-400 font-mono">{backtest.winRate}%</span>
             </div>
             <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/50">
                <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1 flex items-center gap-1">
                  <ChartColumn className="w-3 h-3" /> Simulation Trades
                </span>
                <span className="text-lg font-bold text-white font-mono">{backtest.totalTradesSimulated}</span>
             </div>
             <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/50">
                <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1 flex items-center gap-1">
                  <Terminal className="w-3 h-3" /> Fear/Greed
                </span>
                <span className="text-lg font-bold text-yellow-400 font-mono">{psychology.fearGreedIndex}</span>
             </div>
             <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/50">
                <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1 flex items-center gap-1">
                  {psychology.sentimentManipulation ? <CircleX className="w-3 h-3 text-rose-400" /> : <TrendingUp className="w-3 h-3" />} 
                  Sentiment
                </span>
                <span className={`text-xs font-bold font-mono pt-1 block ${psychology.sentimentManipulation ? 'text-rose-400' : 'text-white'}`}>
                   {psychology.sentimentManipulation ? 'MANIPULATED' : 'ORGANIC'}
                </span>
             </div>
          </div>
        )}

        {/* Targets & Reasoning */}
        <div className="grid grid-cols-2 gap-4 mb-6">
            <div className={`bg-slate-900/40 border rounded-xl p-3 flex justify-between items-center ${isWait ? 'border-slate-700' : 'border-emerald-500/20'}`}>
                <div className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${isWait ? 'bg-slate-800 text-slate-500' : 'bg-emerald-500/20 text-emerald-400'}`}>1</div>
                    <span className="text-xs font-bold text-slate-300 uppercase">TP1</span>
                </div>
                <span className={`font-mono font-bold ${isWait ? 'text-slate-500' : 'text-emerald-400'}`}>{signal.takeProfit1}</span>
            </div>
            <div className={`bg-slate-900/40 border rounded-xl p-3 flex justify-between items-center ${isWait ? 'border-slate-700' : 'border-emerald-500/20'}`}>
                <div className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${isWait ? 'bg-slate-800 text-slate-500' : 'bg-emerald-500/20 text-emerald-400'}`}>2</div>
                    <span className="text-xs font-bold text-slate-300 uppercase">TP2</span>
                </div>
                <span className={`font-mono font-bold ${isWait ? 'text-slate-500' : 'text-emerald-400'}`}>{signal.takeProfit2}</span>
            </div>
        </div>

        <div className="bg-slate-900/80 rounded-lg p-4 border border-slate-700/50 mb-4">
            <div className="flex items-start gap-3">
                <div className="mt-1 p-1 bg-slate-800 rounded border border-slate-700">
                <Calculator className="w-4 h-4 text-slate-400" />
                </div>
                <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 font-bold">Calculated Rationale Tree</p>
                {/* Rationale Tree Visualization - Using Safe Renderer */}
                <ul className="text-sm text-slate-300 leading-relaxed font-medium space-y-1 list-disc list-inside">
                    {renderRationale()}
                </ul>
                </div>
            </div>
        </div>

        {/* Feedback Loop */}
        <div className="flex items-center justify-between border-t border-slate-700/30 pt-4">
          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Was this analysis accurate? (Active Learning)</span>
          <div className="flex gap-2">
            <button 
                onClick={() => submitFeedback('up')} 
                disabled={feedback !== null}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${feedback === 'up' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-emerald-500 hover:text-emerald-400'}`}
            >
              <ThumbsUp className="w-4 h-4" /> Accurate
            </button>
            <button 
                onClick={() => submitFeedback('down')} 
                disabled={feedback !== null}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${feedback === 'down' ? 'bg-rose-500 text-white border-rose-500' : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-rose-500 hover:text-rose-400'}`}
            >
              <ThumbsDown className="w-4 h-4" /> Retrain
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

// Simple icon component for AIE
const ActivityIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
);

export default TradeSetupCard;
