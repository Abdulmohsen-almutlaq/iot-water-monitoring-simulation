import React from 'react';
import './Monitoring.css';
import type { Readings } from '../services/apiService';

interface MonitoringProps {
  readings: Readings;
  error: string | null;
  onRefresh: () => void;
  isLoading?: boolean;
}

// Constants
const FLOW_LOW_THRESHOLD = 0.5;
const PRESSURE_HIGH_THRESHOLD = 4.0;

// Utility functions
const isFlowAnomaly = (value: number | null): boolean => {
  return value !== null && value < FLOW_LOW_THRESHOLD;
};

const isPressureAnomaly = (value: number | null): boolean => {
  return value !== null && value > PRESSURE_HIGH_THRESHOLD;
};

const formatSensorValue = (value: number | null, unit: string): string => {
  return value !== null && value !== undefined ? `${value} ${unit}` : 'No data';
};

const getAnomalyMessage = (sensor: string, value: number | null): string | null => {
  if (sensor === 'flow' && isFlowAnomaly(value)) {
    return '⚠️ Possible Leak';
  }
  if (sensor === 'pressure' && isPressureAnomaly(value)) {
    return '⚠️ Possible Burst';
  }
  return null;
};

const getSensorClassName = (sensor: string, value: number | null): string => {
  const baseClass = 'sensor';
  const anomalyClass = (sensor === 'flow' && isFlowAnomaly(value)) ||
                      (sensor === 'pressure' && isPressureAnomaly(value)) ? 'anomaly' : '';
  return `${baseClass} ${anomalyClass}`.trim();
};

const Monitoring: React.FC<MonitoringProps> = ({
  readings,
  error,
  onRefresh,
  isLoading = false
}) => {
  return (
    <div className="monitoring-container">
      <div className="monitoring-header">
        <h2>IoT Water Monitoring Dashboard</h2>
        <button
          className="refresh-button"
          onClick={onRefresh}
          disabled={isLoading}
        >
          {isLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="sensors">
        <div className={getSensorClassName('flow', readings.flow?.value ?? null)}>
          <h3>Flow Sensor</h3>
          <div className="value">
            {formatSensorValue(readings.flow?.value ?? null, 'L/s')}
          </div>
          {getAnomalyMessage('flow', readings.flow?.value ?? null) && (
            <div className="alert">{getAnomalyMessage('flow', readings.flow?.value ?? null)}</div>
          )}
        </div>
        <div className={getSensorClassName('pressure', readings.pressure?.value ?? null)}>
          <h3>Pressure Sensor</h3>
          <div className="value">
            {formatSensorValue(readings.pressure?.value ?? null, 'bar')}
          </div>
          {getAnomalyMessage('pressure', readings.pressure?.value ?? null) && (
            <div className="alert">{getAnomalyMessage('pressure', readings.pressure?.value ?? null)}</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Monitoring;