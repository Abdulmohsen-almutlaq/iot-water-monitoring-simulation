import { useState, useEffect, useCallback } from 'react';
import { apiService, type ApiResponse, type SensorReading, type Alert, type DataPoint } from '../services/apiService';

// Constants
const POLLING_INTERVAL_MS = 2000;
const MAX_HISTORY_POINTS = 60;

// Types (aligned with API service)
interface Readings {
  flow: SensorReading | null;
  pressure: SensorReading | null;
}

interface SensorDataHook {
  readings: Readings;
  flowHistory: DataPoint[];
  pressureHistory: DataPoint[];
  alerts: Alert[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  acknowledgeAlert: (alertId: string) => Promise<boolean>;
  dismissAlert: (alertId: string) => Promise<boolean>;
}

export const useSensorData = (): SensorDataHook => {
  // State management
  const [readings, setReadings] = useState<Readings>({ flow: null, pressure: null });
  const [flowHistory, setFlowHistory] = useState<DataPoint[]>([]);
  const [pressureHistory, setPressureHistory] = useState<DataPoint[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Data processing
  const processSensorReadings = useCallback((apiResponse: ApiResponse): Readings => {
    return {
      flow: apiResponse.readings.flow,
      pressure: apiResponse.readings.pressure,
    };
  }, []);

  const updateHistoryData = useCallback((sensorType: 'flow' | 'pressure', reading: SensorReading | null) => {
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
      console.log('Fetching data from API service...');
      const apiResponse = await apiService.fetchData();
      console.log('API response received:', apiResponse);

      const validatedReadings = processSensorReadings(apiResponse);
      console.log('Validated readings:', validatedReadings);
      console.log('Processed alerts:', apiResponse.alerts);

      setReadings(validatedReadings);
      setAlerts(apiResponse.alerts);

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

  return {
    readings,
    flowHistory,
    pressureHistory,
    alerts,
    isLoading,
    error,
    refetch: fetchData,
    acknowledgeAlert,
    dismissAlert
  };
};