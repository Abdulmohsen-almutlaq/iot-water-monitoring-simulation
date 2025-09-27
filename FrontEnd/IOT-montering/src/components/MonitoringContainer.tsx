import React, { useState, useEffect, useCallback } from 'react';
import Monitoring from './Monitoring';
import { apiService, type ApiResponse, type Readings } from '../services/apiService';

const MonitoringContainer: React.FC = () => {
  const [readings, setReadings] = useState<Readings>({ flow: null, pressure: null });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const apiResponse: ApiResponse = await apiService.fetchData();

      // Use the validated data from API service
      const validatedData: Readings = {
        flow: apiResponse.readings.flow,
        pressure: apiResponse.readings.pressure,
      };

      setReadings(validatedData);
      setError(null);
    } catch (err) {
      console.error('Error fetching monitoring data:', err);
      if (err instanceof TypeError && err.message.includes('fetch')) {
        setError('Unable to connect to monitoring service. Please check if the service is running.');
      } else if (err instanceof Error) {
        setError(`Failed to fetch data: ${err.message}`);
      } else {
        setError('An unexpected error occurred while fetching data.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 2000); // Update every 2 seconds
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleRefresh = () => {
    fetchData();
  };

  return (
    <Monitoring
      readings={readings}
      error={error}
      onRefresh={handleRefresh}
      isLoading={isLoading}
    />
  );
};

export default MonitoringContainer;