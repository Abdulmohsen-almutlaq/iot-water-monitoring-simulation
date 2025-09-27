import React from 'react';
import './MetricsCard.css';

interface MetricsCardProps {
  title: string;
  value: string | number;
  unit?: string;
  change?: number;
  changeLabel?: string;
  icon?: React.ReactNode;
  status?: 'normal' | 'warning' | 'error' | 'success';
  isLoading?: boolean;
  className?: string;
}

const MetricsCard: React.FC<MetricsCardProps> = ({
  title,
  value,
  unit = '',
  change,
  changeLabel,
  icon,
  status = 'normal',
  isLoading = false,
  className = ''
}) => {
  const formatValue = (val: string | number) => {
    if (typeof val === 'number') {
      if (val >= 1000) {
        return val.toLocaleString();
      }
      return val.toFixed(2);
    }
    return val;
  };

  const getChangeColor = () => {
    if (!change) return '#718096';
    return change > 0 ? '#38a169' : '#e53e3e';
  };

  const getChangeIcon = () => {
    if (!change) return null;
    return change > 0 ? '↗️' : '↘️';
  };

  if (isLoading) {
    return (
      <div className={`metrics-card loading ${className}`}>
        <div className="card-header">
          <div className="skeleton skeleton-title"></div>
          <div className="skeleton skeleton-icon"></div>
        </div>
        <div className="card-value">
          <div className="skeleton skeleton-value"></div>
        </div>
        <div className="card-footer">
          <div className="skeleton skeleton-change"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`metrics-card ${status} ${className}`}>
      <div className="card-header">
        <h3 className="card-title">{title}</h3>
        {icon && <div className="card-icon">{icon}</div>}
      </div>

      <div className="card-value">
        <span className="value">{formatValue(value)}</span>
        {unit && <span className="unit">{unit}</span>}
      </div>

      {(change !== undefined || changeLabel) && (
        <div className="card-footer">
          {change !== undefined && (
            <div className="change-indicator" style={{ color: getChangeColor() }}>
              <span className="change-icon">{getChangeIcon()}</span>
              <span className="change-value">{Math.abs(change)}%</span>
            </div>
          )}
          {changeLabel && <span className="change-label">{changeLabel}</span>}
        </div>
      )}
    </div>
  );
};

export default MetricsCard;