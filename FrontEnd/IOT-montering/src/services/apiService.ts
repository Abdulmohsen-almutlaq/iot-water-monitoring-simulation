// API Service for IoT Water Monitoring
// This service handles all HTTP communication with the backend

export interface SensorReading {
  value: number;
  timestamp: number;
}

export interface Readings {
  flow: SensorReading | null;
  pressure: SensorReading | null;
}

export interface DataPoint {
  timestamp: number;
  value: number;
}

export interface Alert {
  id: string;
  type: 'warning' | 'error' | 'info' | 'success';
  title: string;
  message: string;
  timestamp: number;
  sensor?: string;
  acknowledged?: boolean;
}

export interface ApiResponse {
  readings: Readings;
  alerts: Alert[];
}

class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string = 'http://localhost:5000') {
    this.baseUrl = baseUrl;
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  // Fetch current readings and alerts
  async fetchData(): Promise<ApiResponse> {
    return this.makeRequest<ApiResponse>('/data');
  }

  // Acknowledge an alert
  async acknowledgeAlert(alertId: string): Promise<void> {
    return this.makeRequest<void>(`/alerts/${alertId}/acknowledge`, {
      method: 'POST',
    });
  }

  // Dismiss an alert
  async dismissAlert(alertId: string): Promise<void> {
    return this.makeRequest<void>(`/alerts/${alertId}/dismiss`, {
      method: 'POST',
    });
  }

  // Send sensor data (for testing or manual input)
  async sendSensorData(
    sensor: 'flow' | 'pressure',
    value: number,
    timestamp?: number
  ): Promise<void> {
    return this.makeRequest<void>('/data', {
      method: 'POST',
      body: JSON.stringify({
        sensor,
        value,
        timestamp: timestamp || Date.now() / 1000,
      }),
    });
  }
}

// Export singleton instance
export const apiService = new ApiService();

// Export class for testing or custom instances
export { ApiService };