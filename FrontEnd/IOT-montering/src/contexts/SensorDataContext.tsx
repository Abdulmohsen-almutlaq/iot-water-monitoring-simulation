import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode, useMemo } from 'react';
import { apiService } from '../services/apiService';
import type { Readings, Alert, ApiResponse, DataPoint } from '../services/apiService';

interface SensorDataContextType {
  // Current readings
  readings: Readings;
  // Historical data
  flowHistory: DataPoint[];
  pressureHistory: DataPoint[];
  // Alerts
  alerts: Alert[];
  // Loading and error states
  isLoading: boolean;
  error: string | null;
  // Actions
  refetch: () => Promise<void>;
  acknowledgeAlert: (alertId: string) => Promise<boolean>;
  dismissAlert: (alertId: string) => Promise<boolean>;
}

const SensorDataContext = createContext<SensorDataContextType | undefined>(undefined);

// Constants
const POLLING_INTERVAL_MS = 2000;
const MAX_HISTORY_POINTS = 60;

// Utility functions
const isValidNumber = (value: any): value is number => {
  return typeof value === 'number' && !isNaN(value) && isFinite(value);
};

const isValidTimestamp = (timestamp: any): timestamp is number => {
  return typeof timestamp === 'number' && timestamp > 0;
};

const validateSensorData = (data: any): { value: number; timestamp: number } | null => {
  if (!data || typeof data !== 'object') {
    return null;
  }

  const { value, timestamp } = data;

  if (!isValidNumber(value) || !isValidTimestamp(timestamp)) {
    return null;
  }

  return { value, timestamp };
};

// Provider component
export const SensorDataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // State management
  const [readings, setReadings] = useState<Readings>({ flow: null, pressure: null });
  const [flowHistory, setFlowHistory] = useState<DataPoint[]>([]);
  const [pressureHistory, setPressureHistory] = useState<DataPoint[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Data processing
  const processSensorReadings = useCallback((rawData: ApiResponse): Readings => {
    return {
      flow: validateSensorData(rawData.readings?.flow),
      pressure: validateSensorData(rawData.readings?.pressure),
    };
  }, []);

  const updateHistoryData = useCallback((sensorType: 'flow' | 'pressure', reading: { value: number; timestamp: number } | null) => {
    if (!reading?.value || !reading?.timestamp) {
      return;
    }

    const newPoint: DataPoint = {
      timestamp: reading.timestamp,
      value: reading.value
    };

    const setter = sensorType === 'flow' ? setFlowHistory : setPressureHistory;

    setter(prev => {
      const updated = [...prev, newPoint];
      return updated.slice(-MAX_HISTORY_POINTS);
    });
  }, []);

  // Main data fetching
  const fetchData = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const rawData = await apiService.fetchData();

      const validatedReadings = processSensorReadings(rawData);
      setReadings(validatedReadings);
      setAlerts(rawData.alerts);

      // Update historical data
      updateHistoryData('flow', validatedReadings.flow);
      updateHistoryData('pressure', validatedReadings.pressure);

    } catch (err) {
      const errorMessage = err instanceof Error
        ? err.message.includes('fetch')
          ? 'Unable to connect to monitoring service. Please check if the service is running.'
          : `Failed to fetch data: ${err.message}`
        : 'An unexpected error occurred while fetching data.';

      setError(errorMessage);
      console.error('Error fetching monitoring data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [processSensorReadings, updateHistoryData]);

  // Alert management
  const acknowledgeAlert = useCallback(async (alertId: string): Promise<boolean> => {
    try {
      await apiService.acknowledgeAlert(alertId);
      // Trigger a data refresh to get updated alerts from backend
      await fetchData();
      return true;
    } catch (err) {
      console.error('Error acknowledging alert:', err);
      return false;
    }
  }, [fetchData]);

  const dismissAlert = useCallback(async (alertId: string): Promise<boolean> => {
    try {
      await apiService.dismissAlert(alertId);
      // Trigger a data refresh to get updated alerts from backend
      await fetchData();
      return true;
    } catch (err) {
      console.error('Error dismissing alert:', err);
      return false;
    }
  }, [fetchData]);

  // Lifecycle
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, POLLING_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchData]);

  const contextValue: SensorDataContextType = useMemo(() => ({
    readings,
    flowHistory,
    pressureHistory,
    alerts,
    isLoading,
    error,
    refetch: fetchData,
    acknowledgeAlert,
    dismissAlert,
  }), [readings, flowHistory, pressureHistory, alerts, isLoading, error, fetchData, acknowledgeAlert, dismissAlert]);

  return (
    <SensorDataContext.Provider value={contextValue}>
      {children}
    </SensorDataContext.Provider>
  );
};

// Custom hook to use the sensor data context
export const useSensorDataContext = (): SensorDataContextType => {
  const context = useContext(SensorDataContext);
  if (context === undefined) {
    throw new Error('useSensorDataContext must be used within a SensorDataProvider');
  }
  return context;
};