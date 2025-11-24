
import React from 'react';
import { MexcTickerData } from '../types';
import { ArrowUpRight, ArrowDownRight, Activity, Globe } from 'lucide-react';

interface LiveMexcDataProps {
  data: MexcTickerData | null;
  symbol: string;
  isLoading: boolean;
  trend?: 'Bullish' | 'Bearish' | 'Neutral';
}

const LiveMexcData: React.FC<LiveMexcDataProps> = ({ data, symbol, isLoading, trend }) => {
  
  // Dynamic glow based on the analyzed trend
  let glowClass = "border-slate-700 shadow-lg";
  if (trend === 'Bullish') {
    glowClass = "border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.25)] bg-emerald-950/30";
  } else if (trend === 'Bearish') {
    glowClass = "border-rose-500 shadow-[0_0_30px_rgba(244,63,94,0.25)] bg-rose-950/30";
  }

  if (isLoading) {
    return (
      <div className="animate-pulse bg-slate-800/50 rounded-xl p-4 border border-slate-700 flex items-center justify-between">
         <div className="h-5 w-24 bg-slate-700 rounded"></div>
         <div className="h-5 w-32 bg-slate-700 rounded"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50 text-xs text-slate-500 flex items-center justify-between">
        <span>Symbol: {symbol}</span>
        <span>Real-time data unavailable. Check internet or API limits.</span>
      </div>
    );
  }

  const isPositive = parseFloat(data.priceChangePercent) >= 0;

  return (
    <div className={`backdrop-blur-md rounded-xl border transition-all duration-700 overflow-hidden ${glowClass}`}>
      <div className={`px-4 py-2 border-b border-slate-700/50 flex justify-between items-center ${trend === 'Bullish' ? 'bg-emerald-500/10' : trend === 'Bearish' ? 'bg-rose-500/10' : 'bg-slate-900/50'}`}>
         <span className={`text-xs font-bold flex items-center gap-2 ${trend === 'Bullish' ? 'text-emerald-400' : trend === 'Bearish' ? 'text-rose-400' : 'text-slate-400'}`}>
            <Globe className="w-3 h-3" /> GLOBAL EXCHANGE DATA
         </span>
         <span className="text-[10px] font-mono text-slate-500">24H ROLLING</span>
      </div>
      <div className="p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h4 className="text-2xl font-bold text-white font-mono tracking-tight flex items-baseline gap-2">
            ${parseFloat(data.price).toLocaleString()}
            <span className="text-sm text-slate-400 font-sans font-normal">{data.symbol}</span>
          </h4>
        </div>
        
        <div className={`flex items-center gap-1 px-3 py-1 rounded-lg border ${
            isPositive ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
        }`}>
            {isPositive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            <span className="font-mono font-bold">{parseFloat(data.priceChangePercent).toFixed(2)}%</span>
        </div>

        <div className="hidden sm:block h-8 w-px bg-slate-700"></div>

        <div className="flex flex-col gap-1 text-right">
           <span className="text-[10px] text-slate-500 uppercase font-bold">24h High</span>
           <span className="text-xs font-mono text-slate-300">${parseFloat(data.highPrice).toLocaleString()}</span>
        </div>
        <div className="flex flex-col gap-1 text-right">
           <span className="text-[10px] text-slate-500 uppercase font-bold">24h Low</span>
           <span className="text-xs font-mono text-slate-300">${parseFloat(data.lowPrice).toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};

export default LiveMexcData;
