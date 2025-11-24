
import React from 'react';
import { QuantumScenario } from '../types';
import { GitMerge, ArrowRight, Target, TriangleAlert, Zap, Sparkles } from 'lucide-react';

interface QuantumPredictionCardProps {
  scenarios: QuantumScenario[];
}

const QuantumPredictionCard: React.FC<QuantumPredictionCardProps> = ({ scenarios }) => {
  if (!scenarios || scenarios.length === 0) return null;

  return (
    <div className="bg-slate-900/80 rounded-2xl border border-indigo-500/30 p-6 relative overflow-hidden backdrop-blur-md shadow-2xl animate-fade-in">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

      <div className="flex items-center gap-3 mb-6 relative z-10">
        <div className="p-2 bg-indigo-500 rounded-lg shadow-lg shadow-indigo-500/20">
          <GitMerge className="w-6 h-6 text-white" />
        </div>
        <div>
           <h3 className="text-xl font-bold text-white tracking-tight">Quantum Scenario Matrix</h3>
           <p className="text-xs text-indigo-300">Parallel Market Probabilities (Real-Time Derived)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
         {scenarios.map((scenario, idx) => {
           let theme = '';
           // Explicitly handle Crab for Amber theme, Bull/Green, Bear/Red
           if (scenario.type === 'Bull') theme = 'border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-400';
           else if (scenario.type === 'Bear') theme = 'border-rose-500/30 bg-rose-500/5 hover:bg-rose-500/10 text-rose-400';
           else theme = 'border-amber-500/30 bg-amber-500/5 hover:bg-amber-500/10 text-amber-400';

           return (
             <div key={idx} className={`border rounded-xl p-4 transition-all duration-300 hover:scale-[1.02] ${theme} flex flex-col h-full shadow-lg`}>
                <div className="flex justify-between items-center mb-3">
                   <span className="font-bold uppercase tracking-wider text-sm flex items-center gap-2">
                     <Zap className="w-3 h-3" /> {scenario.type} Path
                   </span>
                   <span className="font-mono font-bold text-lg">{scenario.probability}%</span>
                </div>
                
                {/* Probability Bar */}
                <div className="w-full h-1.5 bg-slate-800/50 rounded-full overflow-hidden mb-4">
                   <div 
                      className={`h-full ${scenario.type === 'Bull' ? 'bg-emerald-500' : scenario.type === 'Bear' ? 'bg-rose-500' : 'bg-amber-500'}`}
                      style={{width: `${scenario.probability}%`}}
                   ></div>
                </div>

                <div className="space-y-3 flex-1">
                   <div className="bg-slate-900/40 rounded-lg p-2.5 border border-slate-700/30 backdrop-blur-sm">
                      <span className="text-[10px] text-slate-500 uppercase block mb-1 flex items-center gap-1">
                        <Target className="w-3 h-3" /> Price Target
                      </span>
                      <span className="font-mono font-bold text-white">{scenario.priceTarget}</span>
                   </div>
                   
                   <div>
                      <span className="text-[10px] text-slate-500 uppercase block mb-1">Condition</span>
                      <p className="text-xs text-slate-200 leading-relaxed min-h-[40px] font-medium">
                        {scenario.condition}
                      </p>
                   </div>
                   
                   <div className="mt-auto pt-2 border-t border-slate-700/20">
                      <span className="text-[10px] text-slate-500 uppercase block mb-1 flex items-center gap-1">
                         <Sparkles className="w-3 h-3" /> Key Catalyst
                      </span>
                      <p className="text-xs italic opacity-90 bg-slate-900/30 p-1.5 rounded border border-slate-700/20">
                        "{scenario.catalyst}"
                      </p>
                   </div>
                </div>
             </div>
           )
         })}
      </div>
    </div>
  );
};

export default QuantumPredictionCard;
