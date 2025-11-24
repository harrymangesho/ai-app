
import React from 'react';
import { RadialBarChart, RadialBar, PolarAngleAxis } from 'recharts';

interface SentimentGaugeProps {
  score: number;
}

const SentimentGauge: React.FC<SentimentGaugeProps> = ({ score }) => {
  // Color scale based on score
  let fill = '#94a3b8'; // neutral slate
  if (score >= 60) fill = '#10b981'; // emerald
  if (score <= 40) fill = '#ef4444'; // red

  const data = [
    {
      name: 'Sentiment',
      value: score,
      fill: fill,
    },
  ];

  return (
    // We use fixed dimensions (w-48 = 192px) to prevent Recharts calculation errors
    <div className="relative w-48 h-48 shrink-0 mx-auto">
      <RadialBarChart 
        width={192} 
        height={192} 
        cx="50%" 
        cy="50%" 
        innerRadius="70%" 
        outerRadius="100%" 
        barSize={20} 
        data={data} 
        startAngle={180} 
        endAngle={0}
      >
        <PolarAngleAxis
          type="number"
          domain={[0, 100]}
          angleAxisId={0}
          tick={false}
        />
        <RadialBar
          background
          dataKey="value"
          cornerRadius={10}
        />
      </RadialBarChart>
      
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/3 text-center pointer-events-none">
        <span className="text-4xl font-bold font-mono" style={{ color: fill }}>
          {score}
        </span>
        <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Sentiment</p>
      </div>
    </div>
  );
};

export default SentimentGauge;
