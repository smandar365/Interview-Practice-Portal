import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

// Register necessary Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const PerformanceGraph = ({ results }) => {
  if (!results || results.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-white/5 bg-slate-800/10 text-slate-400">
        No score history yet. Start practice to see your performance graph!
      </div>
    );
  }

  // Reverse list to show chronological order (oldest to newest)
  const sortedResults = [...results].reverse();

  const labels = sortedResults.map((r, index) => {
    const dateObj = new Date(r.date);
    return dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ` (#${index + 1})`;
  });

  const dataPoints = sortedResults.map((r) => r.percentage);

  const data = {
    labels,
    datasets: [
      {
        label: 'Score Percentage (%)',
        data: dataPoints,
        borderColor: '#38bdf8', // Sky 400
        backgroundColor: 'rgba(56, 189, 248, 0.1)',
        borderWidth: 2,
        tension: 0.3,
        pointBackgroundColor: '#a855f7', // Purple 500
        pointBorderColor: '#fff',
        pointHoverRadius: 7,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // Turn off legend for clean look
      },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#38bdf8',
        bodyColor: '#e2e8f0',
        borderColor: 'rgba(255,255,255,0.08)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: (context) => `Score: ${context.parsed.y}%`,
          title: (tooltipItems) => {
            const index = tooltipItems[0].dataIndex;
            const res = sortedResults[index];
            return `${res.category} Attempt`;
          }
        }
      },
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: '#94a3b8',
          callback: (value) => `${value}%`,
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#94a3b8',
        },
      },
    },
  };

  return (
    <div className="h-72 w-full">
      <Line data={data} options={options} />
    </div>
  );
};

export default PerformanceGraph;
