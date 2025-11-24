
import React from 'react';
import { AdvancedPatterns, MacroAnalysis } from '../types';
import { Newspaper, Link2, Sigma, Triangle, BoxSelect, Radio, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface AdvancedAnalysisCardProps {
  patterns: AdvancedPatterns;
  macro: MacroAnalysis;
}

const AdvancedAnalysisCard: React.FC<AdvancedAnalysisCardProps> = ({ patterns, macro }) => {
  
  // News Widget Dynamic Styling
  let newsTheme = "bg-slate-800/60 border-slate-700/50";
  let newsTitleColor = "text-white";
  
  // Strengthened colors for better visibility
  if (macro.newsImpact.sentiment === 'Bullish') {
      newsTheme = "bg-emerald-950/40 border-emerald-500/60 shadow-[0_0_20px_rgba(16,185,129,0.2)]";
      newsTitleColor = "text-emerald-400";
  } else if (macro.newsImpact.sentiment === 'Bearish') {
      newsTheme = "bg-rose-950/40 border-rose-500/60 shadow-[0_0_20px_rgba(244,63,94,0.2)]";
      newsTitleColor = "text-rose-400";
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in min-w-0">
      
      {/* Patterns Column */}
      <div className="bg-slate-800/60 rounded-2xl border border-slate-700/50 p-6 backdrop-blur-sm flex flex-col h-full min-w-0">
         <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-700/50">
            <div className="p-2 bg-indigo-500/10 rounded-lg">
               <Sigma className="w-5 h-5 text-indigo-400" />
            </div>
            <h3 className="text-lg font-bold text-white">Advanced Pattern Engine</h3>
         </div>

         <div className="space-y-6 flex-1">
            {/* Geometric / Wyckoff */}
            {patterns.geometricSetup && (
              <div className="relative pl-4 border-l-2 border-amber-500/30">
                 <span className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-slate-900 border-2 border-amber-500"></span>
                 <h4 className="text-sm font-bold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <BoxSelect className="w-4 h-4" /> Geometric Structure
                 </h4>
                 <div className="bg-amber-900/10 rounded-xl p-4 border border-amber-500/20">
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-sm font-bold text-white break-words">{patterns.geometricSetup.name}</span>
                       <span className="text-[10px] bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded font-bold border border-amber-500/20 shrink-0 ml-2">
                         {patterns.geometricSetup.confidence}%
                       </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed opacity-80 break-words">
                       {patterns.geometricSetup.description}
                    </p>
                 </div>
              </div>
            )}

            {/* Elliott Wave */}
            <div className="relative pl-4 border-l-2 border-indigo-500/30">
               <span className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-slate-900 border-2 border-indigo-500"></span>
               <h4 className="text-sm font-bold text-indigo-300 uppercase tracking-wider mb-2 flex items-center gap-2">
                  Elliott Wave Theory
               </h4>
               <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/50">
                  <div className="grid grid-cols-2 gap-4 mb-3">
                     <div>
                        <span className="text-[10px] text-slate-500 uppercase block">Current Wave</span>
                        <span className="text-sm font-bold text-white">{patterns.elliottWave.currentWave}</span>
                     </div>
                     <div>
                        <span className="text-[10px] text-slate-500 uppercase block">Cycle Degree</span>
                        <span className="text-sm font-mono text-slate-300">{patterns.elliottWave.cycle}</span>
                     </div>
                  </div>
                  <div className="pt-3 border-t border-slate-700/50">
                     <span className="text-[10px] text-slate-500 uppercase block mb-1">Projected Path</span>
                     <p className="text-sm text-indigo-200 italic break-words">{patterns.elliottWave.nextMove}</p>
                  </div>
               </div>
            </div>

            {/* Harmonic Patterns */}
            <div className="relative pl-4 border-l-2 border-pink-500/30">
               <span className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-slate-900 border-2 border-pink-500"></span>
               <h4 className="text-sm font-bold text-pink-300 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <Triangle className="w-4 h-4" /> Harmonic Geometry
               </h4>
               {patterns.harmonicPattern.detected ? (
                  <div className="bg-pink-500/10 rounded-xl p-4 border border-pink-500/20">
                     <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-bold text-white">{patterns.harmonicPattern.name}</span>
                        <span className="text-[10px] bg-pink-500 text-white px-2 py-0.5 rounded-full font-bold shadow-lg shadow-pink-500/20">DETECTED</span>
                     </div>
                     <div className="text-xs text-pink-200 mt-1">
                        Completion Zone: <span className="font-mono font-bold bg-slate-900/30 px-1 py-0.5 rounded ml-1">{patterns.harmonicPattern.completionZone}</span>
                     </div>
                  </div>
               ) : (
                  <div className="bg-slate-900/30 rounded-xl p-4 border border-slate-700/50 flex items-center gap-2 text-slate-500">
                     <Minus className="w-4 h-4" /> <span className="text-xs italic">No valid harmonic pattern found.</span>
                  </div>
               )}
            </div>
         </div>
      </div>

      {/* Macro & Correlations Column */}
      <div className="space-y-6 flex flex-col h-full min-w-0">
         
         {/* Macro News Impact - DYNAMIC STYLING */}
         <div className={`rounded-2xl border p-6 backdrop-blur-sm transition-all duration-700 ${newsTheme} min-w-0`}>
            <div className="flex items-center justify-between mb-4">
               <div className="flex items-center gap-2">
                  <Newspaper className={`w-5 h-5 ${newsTitleColor}`} />
                  <h3 className={`text-sm font-bold ${newsTitleColor}`}>Event & News Impact</h3>
               </div>
               <span className="text-[10px] bg-blue-900/30 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded flex items-center gap-1 animate-pulse shrink-0">
                  <Radio className="w-3 h-3" /> LIVE FEED
               </span>
            </div>
            <div className={`p-4 rounded-xl border ${
               macro.newsImpact.sentiment === 'Bullish' ? 'bg-emerald-500/10 border-emerald-500/30' :
               macro.newsImpact.sentiment === 'Bearish' ? 'bg-rose-500/10 border-rose-500/30' :
               'bg-slate-700/20 border-slate-600/20'
            }`}>
               <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-bold text-slate-400 uppercase">Market Catalyst</span>
                  <span className={`text-xs font-bold px-2 py-1 rounded uppercase flex items-center gap-1 ${
                     macro.newsImpact.sentiment === 'Bullish' ? 'bg-emerald-500/20 text-emerald-400' :
                     macro.newsImpact.sentiment === 'Bearish' ? 'bg-rose-500/20 text-rose-400' :
                     'bg-slate-600 text-slate-300'
                  }`}>
                     {macro.newsImpact.sentiment === 'Bullish' && <TrendingUp className="w-3 h-3"/>}
                     {macro.newsImpact.sentiment === 'Bearish' && <TrendingDown className="w-3 h-3"/>}
                     {macro.newsImpact.sentiment}
                  </span>
               </div>
               <p className="text-sm text-slate-200 leading-relaxed font-medium break-words">
                  "{macro.newsImpact.summary}"
               </p>
            </div>
         </div>

         {/* Correlations Heatmap */}
         <div className="bg-slate-800/60 rounded-2xl border border-slate-700/50 p-6 backdrop-blur-sm flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-4">
               <Link2 className="w-5 h-5 text-cyan-400" />
               <h3 className="text-sm font-bold text-white">Asset Correlations (Heatmap)</h3>
            </div>
            <div className="space-y-4">
               {macro.correlations.map((corr, idx) => {
                  const intensity = Math.min(Math.abs(corr.coefficient), 1);
                  const isPos = corr.coefficient >= 0;
                  
                  // Heatmap Logic: 
                  // Calculate opacity based on correlation strength (0 to 1)
                  // Strong correlations get higher opacity background
                  const bgAlpha = 0.05 + (intensity * 0.25);
                  const borderAlpha = 0.1 + (intensity * 0.4);
                  
                  const style = {
                      backgroundColor: isPos ? `rgba(16, 185, 129, ${bgAlpha})` : `rgba(244, 63, 94, ${bgAlpha})`,
                      borderColor: isPos ? `rgba(16, 185, 129, ${borderAlpha})` : `rgba(244, 63, 94, ${borderAlpha})`
                  };

                  return (
                    <div key={idx} className="p-3 rounded-lg border min-w-0 transition-all hover:scale-[1.02]" style={style}>
                        <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold border shrink-0 ${
                                    isPos ? 'bg-emerald-900/40 border-emerald-500/30 text-emerald-300' : 'bg-rose-900/40 border-rose-500/30 text-rose-300'
                                }`}>
                                    {corr.asset.substring(0, 3)}
                                </div>
                                <div className="flex flex-col min-w-0">
                                    <span className="text-sm font-bold text-white truncate">{corr.asset}</span>
                                    <span className={`text-[10px] uppercase font-bold tracking-wider truncate ${isPos ? 'text-emerald-200' : 'text-rose-200'}`}>
                                        {corr.relationship}
                                    </span>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className={`font-mono font-bold text-lg leading-none block ${isPos ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    {isPos ? '+' : ''}{corr.coefficient}
                                </span>
                            </div>
                        </div>
                        
                        {/* Heatmap Bar */}
                        <div className="relative h-1.5 bg-slate-900/60 rounded-full w-full overflow-hidden mt-2 shadow-inner">
                            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-500/50 z-10"></div>
                            <div 
                                className={`absolute top-0 bottom-0 transition-all duration-1000 ${
                                    isPos ? 'bg-gradient-to-r from-emerald-600 to-emerald-400' : 'bg-gradient-to-l from-rose-600 to-rose-400'
                                }`}
                                style={{
                                    left: isPos ? '50%' : `${50 - (intensity * 50)}%`,
                                    width: `${intensity * 50}%`
                                }}
                            ></div>
                        </div>
                    </div>
               )})}
               
               {macro.correlations.length === 0 && (
                   <div className="text-center p-4 text-slate-500 italic text-sm">
                       No significant correlations detected for this asset class.
                   </div>
               )}
            </div>
         </div>

      </div>

    </div>
  );
};

export default AdvancedAnalysisCard;
