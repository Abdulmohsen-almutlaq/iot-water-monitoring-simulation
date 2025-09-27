import React from 'react';
import './SensorChart.css';
import type { DataPoint } from '../services/apiService';

interface SensorChartProps {
  data: DataPoint[];
  title: string;
  unit?: string;
  color?: string;
  height?: number;
  showGrid?: boolean;
  className?: string;
}

const SensorChart: React.FC<SensorChartProps> = ({
  data,
  title,
  unit = '',
  color = '#3182ce',
  height = 200,
  showGrid = true,
  className = ''
}) => {
  if (!data || data.length === 0) {
    return (
      <div className={`sensor-chart empty ${className}`}>
        <div className="chart-header">
          <h3>{title}</h3>
        </div>
        <div className="no-data">
          <span>No data available</span>
        </div>
      </div>
    );
  }

  const width = 400;
  const padding = { top: 20, right: 20, bottom: 40, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Calculate min/max values
  const values = data.map(d => d.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const valueRange = maxValue - minValue || 1;

  // Calculate scale functions
  const xScale = (index: number) => (index / (data.length - 1)) * chartWidth;
  const yScale = (value: number) => chartHeight - ((value - minValue) / valueRange) * chartHeight;

  // Generate path for the line
  const linePath = data
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${xScale(index)} ${yScale(point.value)}`)
    .join(' ');

  // Generate grid lines
  const gridLines = [];
  if (showGrid) {
    // Horizontal grid lines
    for (let i = 0; i <= 4; i++) {
      const y = (i / 4) * chartHeight;
      const value = maxValue - (i / 4) * valueRange;
      gridLines.push(
        <g key={`h-grid-${i}`}>
          <line
            x1={0}
            y1={y}
            x2={chartWidth}
            y2={y}
            stroke="#e2e8f0"
            strokeWidth="1"
            strokeDasharray="2,2"
          />
          <text
            x={-10}
            y={y + 4}
            textAnchor="end"
            fontSize="10"
            fill="#718096"
          >
            {value.toFixed(1)}
          </text>
        </g>
      );
    }

    // Vertical grid lines (timestamps)
    for (let i = 0; i < data.length; i += Math.max(1, Math.floor(data.length / 5))) {
      const x = xScale(i);
      const date = new Date(data[i].timestamp * 1000);
      const timeLabel = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      gridLines.push(
        <g key={`v-grid-${i}`}>
          <line
            x1={x}
            y1={0}
            x2={x}
            y2={chartHeight}
            stroke="#e2e8f0"
            strokeWidth="1"
            strokeDasharray="2,2"
          />
          <text
            x={x}
            y={chartHeight + 15}
            textAnchor="middle"
            fontSize="10"
            fill="#718096"
          >
            {timeLabel}
          </text>
        </g>
      );
    }
  }

  return (
    <div className={`sensor-chart ${className}`}>
      <div className="chart-header">
        <h3>{title}</h3>
        <div className="chart-legend">
          <span
            className="legend-color"
            style={{ backgroundColor: color }}
          ></span>
          <span className="legend-text">
            {unit && `${unit}`}
          </span>
        </div>
      </div>

      <div className="chart-container">
        <svg width={width} height={height} className="chart-svg">
          <g transform={`translate(${padding.left}, ${padding.top})`}>
            {/* Grid lines */}
            {showGrid && gridLines}

            {/* Chart area background */}
            <rect
              x={0}
              y={0}
              width={chartWidth}
              height={chartHeight}
              fill="rgba(255, 255, 255, 0.5)"
              stroke="#e2e8f0"
              strokeWidth="1"
            />

            {/* Data line */}
            <path
              d={linePath}
              fill="none"
              stroke={color}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Data points */}
            {data.map((point, index) => (
              <circle
                key={`point-${index}`}
                cx={xScale(index)}
                cy={yScale(point.value)}
                r="3"
                fill={color}
                stroke="white"
                strokeWidth="2"
              />
            ))}
          </g>
        </svg>
      </div>

      <div className="chart-footer">
        <div className="chart-stats">
          <span className="stat">
            Min: {minValue.toFixed(2)} {unit}
          </span>
          <span className="stat">
            Max: {maxValue.toFixed(2)} {unit}
          </span>
          <span className="stat">
            Latest: {data[data.length - 1]?.value.toFixed(2)} {unit}
          </span>
        </div>
      </div>
    </div>
  );
};

export default SensorChart;