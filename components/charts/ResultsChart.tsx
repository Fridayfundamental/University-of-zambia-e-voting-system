import React from 'react';
import { VoteResult } from '../../types';
import { useParentSize } from '../../hooks/useParentSize';

interface ResultsChartProps {
  results: VoteResult[];
}

const ResultsChart: React.FC<ResultsChartProps> = ({ results }) => {
  const { ref, width, height } = useParentSize<HTMLDivElement>();
  
  if (!results || results.length === 0) {
    return <div ref={ref} className="w-full h-64 flex items-center justify-center text-slate-500">No results to display.</div>;
  }

  const maxVotes = Math.max(...results.map(r => r.voteCount), 0);
  const chartHeight = height - 40; // For labels
  const barWidth = width / (results.length * 2);

  return (
    <div ref={ref} className="w-full h-96 p-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
      <svg width={width} height={height} aria-label="Election Results Bar Chart">
        <g>
          {results.map((result, index) => {
            const barHeight = maxVotes > 0 ? (result.voteCount / maxVotes) * chartHeight : 0;
            const x = (index * width) / results.length;
            const y = chartHeight - barHeight;

            return (
              <g key={result.candidateId}>
                <title>{`${result.candidateName}: ${result.voteCount} votes`}</title>
                <rect
                  x={x + barWidth / 2}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  className="fill-current text-blue-500 hover:text-blue-400 transition-colors"
                />
                <text
                  x={x + barWidth}
                  y={chartHeight + 15}
                  textAnchor="middle"
                  className="text-xs fill-current text-slate-600 dark:text-slate-300"
                >
                  {result.candidateName}
                </text>
                 <text
                  x={x + barWidth}
                  y={y - 5}
                  textAnchor="middle"
                  className="text-sm font-bold fill-current text-slate-800 dark:text-slate-100"
                >
                  {result.voteCount}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};

export default ResultsChart;
