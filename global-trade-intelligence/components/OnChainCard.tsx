
import React from 'react';
import { OnChainData, SecurityScan, GasAnalytics, ArbitrageSignal, AssetClass } from '../types';
import { Waves, Lock, ShieldCheck, AlertOctagon, Fuel, ArrowLeftRight, Zap, Info, Search, Globe, Scale, Siren, Building2, Banknote } from 'lucide-react';

interface OnChainCardProps {
  onChain: OnChainData;
  security: SecurityScan;
  gas?: GasAnalytics;
  arbitrage?: ArbitrageSignal;
  assetClass?: AssetClass; // Pass generic asset class
}

const OnChainCard: React.FC<OnChainCardProps> = ({ onChain, security, gas, arbitrage, assetClass = 'Crypto' }) => {
  
  // Dynamic Labels based on Asset Class
  const isCrypto = assetClass === 'Crypto';
  const isStock = assetClass === 'Stock';
  const isForex = assetClass === 'Forex';

  const internalsLabel = isStock ? "Institutional Flow" : isForex ? "Central Bank Data" : "Whale & On-Chain";
  const flowLabel = isStock ? "Net Block Trades" : isForex ? "Smart Money Positioning" : "Wallet Inflow";
  const gasLabel = isStock ? "Market Liquidity/Spread" : isForex ? "Yield Spread/Fee" : "Gas Optimizer";
  const securityLabel = isStock ? "Earnings & Financial Health" : isForex ? "Macro Economic Risk" : "Security & Audit Check";

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-fade-in min-w-0">
      
      {/* Market Internals (Whale/Insti) */}
      <div className="md:col-span-6 bg-slate-800/40 rounded-xl border border-slate-700/50 p-5 backdrop-blur-sm hover:border-slate-600 transition-colors min-w-0">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-700/30">
          <div className="flex items-center gap-2">
            {isStock ? <Building2 className="w-5 h-5 text-blue-400" /> : <Waves className="w-5 h-5 text-blue-400" />}
            <h3 className="text-sm font-bold text-white">{internalsLabel}</h3>
          </div>
          <span className="text-[10px] bg-blue-900/30 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded flex items-center gap-1 animate-pulse shrink-0">
            <Globe className="w-3 h-3" /> LIVE SCAN
          </span>
        </div>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-slate-900/30 p-2 rounded-lg">
            <span className="text-xs text-slate-400">Direction Bias</span>
            <span className={`text-xs font-bold px-2 py-1 rounded border ${
              onChain.whaleActivity === 'Accumulation' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
              onChain.whaleActivity === 'Distribution' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' :
              'bg-slate-700/50 border-slate-600 text-slate-300'
            }`}>
              {onChain.whaleActivity.toUpperCase()}
            </span>
          </div>

          <div className="flex flex-col gap-1">
             <span className="text-[10px] text-slate-500 uppercase font-bold">{flowLabel}</span>
             <div className="text-xs font-mono text-slate-300 bg-slate-900/50 p-3 rounded-lg border border-slate-700/50 flex items-start gap-2 break-all">
                <Search className="w-3 h-3 text-blue-400 mt-0.5 shrink-0" />
                <span className="leading-relaxed">{onChain.walletInflow}</span>
             </div>
          </div>

          <div className="flex justify-between items-center">
             <span className="text-xs text-slate-400">Market Sentiment</span>
             <span className="text-xs text-slate-200 font-medium px-2 py-1 bg-slate-700/30 rounded">{onChain.holderSentiment}</span>
          </div>
        </div>
      </div>

      {/* Security / Fundamental Scan */}
      <div className="md:col-span-6 bg-slate-800/40 rounded-xl border border-slate-700/50 p-5 backdrop-blur-sm hover:border-slate-600 transition-colors min-w-0">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-700/30">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-orange-400" />
            <h3 className="text-sm font-bold text-white">{securityLabel}</h3>
          </div>
          <span className="text-[10px] bg-orange-900/30 text-orange-300 border border-orange-500/30 px-2 py-0.5 rounded flex items-center gap-1 shrink-0">
            <Search className="w-3 h-3" /> VERIFIED
          </span>
        </div>

        <div className="space-y-4">
           <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">{isCrypto ? 'Safety Score' : 'Health Score'}</span>
              <div className="flex items-center gap-3">
                 <div className="w-24 h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${security.scamScore > 50 ? 'bg-rose-500' : 'bg-emerald-500'}`} 
                      style={{width: `${100 - security.scamScore}%`}}
                    ></div>
                 </div>
                 <span className={`text-sm font-bold ${security.scamScore > 50 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {100 - security.scamScore}/100
                 </span>
              </div>
           </div>

           <div className="grid grid-cols-2 gap-3 mt-2">
              <div className="bg-slate-900/50 p-2.5 rounded border border-slate-700/50 flex flex-col items-center text-center">
                 <span className="text-[10px] text-slate-500 uppercase mb-1">{isCrypto ? 'Liquidity Status' : 'Float Status'}</span>
                 {security.liquidityLock ? (
                   <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold"><Lock className="w-3 h-3" /> SECURE</div>
                 ) : (
                   <div className="flex items-center gap-1 text-rose-400 text-xs font-bold"><AlertOctagon className="w-3 h-3" /> RISK</div>
                 )}
              </div>
              <div className="bg-slate-900/50 p-2.5 rounded border border-slate-700/50 flex flex-col items-center text-center">
                 <span className="text-[10px] text-slate-500 uppercase mb-1">{isCrypto ? 'Audit' : 'Financials'}</span>
                 <span className="text-[10px] text-slate-300 leading-tight line-clamp-2">{security.contractAudit || "Verified"}</span>
              </div>
           </div>
           
           <div className="text-[10px] text-slate-500 text-center">
              Risk Level: <span className={`font-bold ${security.honeyPotRisk === 'High' ? 'text-rose-400' : 'text-emerald-400'}`}>{security.honeyPotRisk.toUpperCase()}</span>
           </div>
        </div>
      </div>

      {/* Gas/Spread & Arbitrage Row */}
      {gas && arbitrage && (
        <>
          <div className="md:col-span-6 bg-slate-800/40 rounded-xl border border-slate-700/50 p-5 hover:border-purple-500/30 transition-all group min-w-0">
             <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-700/30">
               <div className="flex items-center gap-2">
                 {isCrypto ? <Fuel className="w-5 h-5 text-purple-400" /> : <Banknote className="w-5 h-5 text-purple-400" />}
                 <h3 className="text-sm font-bold text-white">{gasLabel}</h3>
               </div>
               <span className="text-[10px] text-slate-500 font-mono uppercase">Live Data</span>
             </div>
             
             <div className="flex justify-between items-center mb-4">
                <span className="text-xs text-slate-400">{isCrypto ? 'Current Fee' : 'Spread/Vol'}</span>
                <span className="text-xl font-mono font-bold text-purple-300">{gas.estimatedGwei}</span>
             </div>
             
             <div className="flex justify-between items-center mb-4">
                <span className="text-xs text-slate-400">Congestion</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
                    gas.networkCongestion === 'High' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 
                    gas.networkCongestion === 'Medium' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                }`}>{gas.networkCongestion.toUpperCase()}</span>
             </div>
             
             <div className="mt-2 p-2.5 bg-purple-900/20 border border-purple-500/20 rounded text-[10px] text-purple-200 flex items-start gap-2">
                <Info className="w-3 h-3 mt-0.5 shrink-0 text-purple-400" /> 
                {gas.optimizationTip}
             </div>
          </div>

          <div className="md:col-span-6 bg-slate-800/40 rounded-xl border border-slate-700/50 p-5 hover:border-cyan-500/30 transition-all group min-w-0">
             <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-700/30">
               <div className="flex items-center gap-2">
                 <Scale className="w-5 h-5 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
                 <h3 className="text-sm font-bold text-white">Global Arbitrage</h3>
               </div>
               <span className="text-[10px] text-slate-500 font-mono uppercase">Cross-Market</span>
             </div>
             
             <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/30 mb-3 min-h-[60px] flex items-center">
                {arbitrage.exchangeSpread ? (
                     <div className="text-xs font-mono text-cyan-100 w-full break-all">
                        {arbitrage.exchangeSpread}
                     </div>
                ) : (
                    <div className="text-xs text-slate-500 w-full text-center italic">Scanning markets...</div>
                )}
             </div>

             {arbitrage.opportunity ? (
               <div className="bg-emerald-500/20 border border-emerald-500/30 rounded p-2 text-center animate-pulse">
                 <span className="flex justify-center items-center gap-1 text-emerald-400 font-bold text-xs mb-1">
                    <Zap className="w-3 h-3" /> OPPORTUNITY DETECTED
                 </span>
                 <div className="text-sm font-mono font-bold text-white">{arbitrage.potentialProfit}</div>
               </div>
             ) : (
               <div className="flex items-center justify-center p-2 text-[10px] text-slate-500 bg-slate-900/20 rounded border border-slate-800">
                  <ArrowLeftRight className="w-3 h-3 mr-2" /> Markets Efficient (No Spread)
               </div>
             )}
          </div>
        </>
      )}

    </div>
  );
};

export default OnChainCard;
