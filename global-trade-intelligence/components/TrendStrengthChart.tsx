import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface TrendStrengthChartProps {
  strength: number; // 0-100
  direction: 'Bullish' | 'Bearish' | 'Neutral';
}

const TrendStrengthChart: React.FC<TrendStrengthChartProps> = ({ strength, direction }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = 200;
    const height = 20;
    const margin = { left: 0, right: 0, top: 0, bottom: 0 };

    // Determine color
    const color = direction === 'Bullish' ? '#10b981' : direction === 'Bearish' ? '#ef4444' : '#64748b';

    // Background track
    svg.append("rect")
      .attr("x", 0)
      .attr("y", 0)
      .attr("width", width)
      .attr("height", height)
      .attr("fill", "#1e293b")
      .attr("rx", 4);

    // Animated bar
    const bar = svg.append("rect")
      .attr("x", 0)
      .attr("y", 0)
      .attr("width", 0) // Start at 0
      .attr("height", height)
      .attr("fill", color)
      .attr("rx", 4);

    // Transition
    bar.transition()
      .duration(1000)
      .ease(d3.easeCubicOut)
      .attr("width", (strength / 100) * width);

  }, [strength, direction]);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-xs text-slate-400 font-mono mb-1">
        <span>STR: {strength}%</span>
        <span className={direction === 'Bullish' ? 'text-emerald-400' : direction === 'Bearish' ? 'text-rose-400' : 'text-slate-400'}>
            {direction.toUpperCase()}
        </span>
      </div>
      <svg ref={svgRef} width="100%" height="20" viewBox="0 0 200 20" preserveAspectRatio="none" className="w-full h-3" />
    </div>
  );
};

export default TrendStrengthChart;