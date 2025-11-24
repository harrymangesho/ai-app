
import React from 'react';
import { StrategySettings } from '../types';
import { Settings, Sliders, Activity, Zap, BarChart2, X } from 'lucide-react';

interface StrategyBuilderProps {
  settings: StrategySettings;
  onUpdate: (settings: StrategySettings) => void;
  onClose: () => void;
}

const StrategyBuilder: React.FC<StrategyBuilderProps> = ({ settings, onUpdate, onClose }) => {
  
  const toggleIndicator = (ind: string) => {
    const newInds = settings.indicators.includes(ind)
      ? settings.indicators.filter(i => i !== ind)
      : [...settings.indicators, ind];
    onUpdate({ ...settings, indicators: newInds });
  };

  const indicatorGroups = {
    "Momentum & Oscillators": ['RSI', 'Stochastic', 'MACD', 'CCI'],
    "Trend & Direction": ['EMA Cross', 'Bollinger Bands', 'Ichimoku Cloud', 'Parabolic SAR'],
    "Volume & Liquidity": ['Volume Profile', 'OBV', 'Money Flow Index'],
    "Advanced Structures": ['Order Blocks', 'Fair Value Gaps', 'Fibonacci Levels', 'Divergence']
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
        <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative shadow-2xl">
            <button onClick={onClose} className="absolute top-6 right-6 p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition-colors z-10">
                <X className="w-6 h-6 text-slate-400" />
            </button>
            
            <div className="p-8">
                <div className="flex items-center gap-3 mb-8 border-b border-slate-800 pb-6">
                    <div className="p-3 bg-gradient-to-br from-emerald-500 to-cyan-600 rounded-xl shadow-lg">
                    <Sliders className="w-6 h-6 text-white" />
                    </div>
                    <div>
                    <h3 className="text-2xl font-bold text-white">Strategy Intelligence Builder</h3>
                    <p className="text-sm text-slate-400">Configure your Virtual Analyst for Stocks, Forex, & Crypto</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    {/* Risk Profile */}
                    <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Risk Tolerance</label>
                    <div className="grid grid-cols-2 gap-2">
                        {['Conservative', 'Moderate', 'Aggressive', 'Degen'].map((risk) => (
                        <button
                            key={risk}
                            onClick={() => onUpdate({ ...settings, riskTolerance: risk as any })}
                            className={`px-3 py-3 rounded-xl text-xs font-bold border transition-all ${
                            settings.riskTolerance === risk
                                ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/20'
                                : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600 hover:bg-slate-700'
                            }`}
                        >
                            {risk}
                        </button>
                        ))}
                    </div>
                    </div>

                    {/* Timeframe */}
                    <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Timeframe Focus</label>
                    <select
                        value={settings.preferredTimeframe}
                        onChange={(e) => onUpdate({ ...settings, preferredTimeframe: e.target.value as any })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-emerald-500 outline-none appearance-none font-bold"
                    >
                        <option>Scalp (1m-15m)</option>
                        <option>Day (1h-4h)</option>
                        <option>Swing (Daily)</option>
                    </select>
                    </div>

                    {/* Indicators Categories */}
                    <div className="md:col-span-2 space-y-6 mt-4">
                    <div className="flex items-center gap-2 mb-2">
                        <BarChart2 className="w-5 h-5 text-cyan-400" />
                        <label className="text-sm font-bold text-white uppercase tracking-wider">Built-In Indicator Engine</label>
                    </div>
                    <p className="text-xs text-slate-400 -mt-2 mb-4 bg-slate-800/50 p-3 rounded-lg border border-slate-800">
                        Select metrics you want the AI to calculate. It will use Visual Scanning + Web Search to determine values even if indicators are missing from your chart.
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(indicatorGroups).map(([groupName, indicators]) => (
                            <div key={groupName} className="bg-slate-800/40 p-5 rounded-2xl border border-slate-700/50 hover:border-slate-600 transition-colors">
                            <h4 className="text-xs font-bold text-slate-300 mb-4 uppercase flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
                                {groupName}
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {indicators.map((ind) => (
                                    <button
                                    key={ind}
                                    onClick={() => toggleIndicator(ind)}
                                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all flex items-center gap-1.5 ${
                                        settings.indicators.includes(ind)
                                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.1)]'
                                        : 'bg-slate-900 text-slate-500 border-slate-800 hover:border-slate-600 hover:text-slate-300'
                                    }`}
                                    >
                                    {settings.indicators.includes(ind) && <Zap className="w-3 h-3 text-yellow-400 fill-current" />}
                                    {ind}
                                    </button>
                                ))}
                            </div>
                            </div>
                        ))}
                    </div>
                    </div>

                    {/* Smart Money Toggle */}
                    <div className="md:col-span-2 flex items-center justify-between bg-gradient-to-r from-indigo-900/40 to-slate-900 p-4 rounded-2xl border border-indigo-500/20">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-indigo-500 rounded-xl text-white shadow-lg shadow-indigo-500/20">
                        <Activity className="w-5 h-5" />
                        </div>
                        <div>
                        <span className="block text-base font-bold text-white">Smart Money & Institutional Flow</span>
                        <span className="text-xs text-indigo-200">Detect Whales, Dark Pools, and Bank Levels via Deep Search</span>
                        </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                            type="checkbox" 
                            className="sr-only peer"
                            checked={settings.useSmartMoney}
                            onChange={(e) => onUpdate({ ...settings, useSmartMoney: e.target.checked })}
                        />
                        <div className="w-14 h-7 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-indigo-500"></div>
                    </label>
                    </div>

                </div>
                
                <div className="mt-8 pt-6 border-t border-slate-800 flex justify-end">
                    <button onClick={onClose} className="px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all hover:scale-105">
                        Save Configuration
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

export default StrategyBuilder;
