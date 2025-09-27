import { useMemo, useCallback } from 'react';
import DashboardLayout from './components/DashboardLayout';
import MonitoringContainer from './components/MonitoringContainer';
import MetricsCard from './components/MetricsCard';
import AlertsPanel from './components/AlertsPanel';
import SystemStatus from './components/SystemStatus';
import SensorChart from './components/SensorChart';
import DataTable from './components/DataTable';
import { useSensorDataContext } from './contexts/SensorDataContext';
import './App.css';

// Constants
const RECENT_READINGS_COUNT = 10;
const TABLE_PAGE_SIZE = 5;
const FLOW_LOW_THRESHOLD = 0.5;
const PRESSURE_HIGH_THRESHOLD = 4.0;

// Types
interface SystemComponent {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'warning' | 'error';
  lastSeen?: number;
  message?: string;
}

interface TableRow {
  timestamp: number;
  sensor: 'flow' | 'pressure';
  value: number;
  status: 'normal' | 'warning';
}

// Utility functions
const formatTimestamp = (timestamp: number): string => {
  return new Date(timestamp * 1000).toLocaleString();
};

const getSensorStatus = (sensor: 'flow' | 'pressure', value: number): 'normal' | 'warning' => {
  if (sensor === 'flow' && value < FLOW_LOW_THRESHOLD) return 'warning';
  if (sensor === 'pressure' && value > PRESSURE_HIGH_THRESHOLD) return 'warning';
  return 'normal';
};

const getStatusIcon = (sensor: 'flow' | 'pressure', value: number): string => {
  const status = getSensorStatus(sensor, value);
  return status === 'warning' ? '⚠️' : '✅';
};

const getMetricsStatus = (sensor: 'flow' | 'pressure', value: number | null): 'normal' | 'error' | 'warning' => {
  if (!value) return 'normal';
  if (sensor === 'flow' && value < FLOW_LOW_THRESHOLD) return 'error';
  if (sensor === 'pressure' && value > PRESSURE_HIGH_THRESHOLD) return 'warning';
  return 'normal';
};

function App() {
  // Data and state
  const { readings, flowHistory, pressureHistory, alerts, acknowledgeAlert, dismissAlert } = useSensorDataContext();

  const systemComponents: SystemComponent[] = [
    { id: 'flow-sensor', name: 'Flow Sensor', status: 'online', lastSeen: Date.now() / 1000 },
    { id: 'pressure-sensor', name: 'Pressure Sensor', status: 'online', lastSeen: Date.now() / 1000 },
    { id: 'monitoring-service', name: 'Monitoring Service', status: 'online', lastSeen: Date.now() / 1000 },
  ];

  // Event handlers
  const handleAcknowledgeAlert = useCallback(async (alertId: string) => {
    const success = await acknowledgeAlert(alertId);
    if (!success) {
      console.error('Failed to acknowledge alert:', alertId);
    }
  }, [acknowledgeAlert]);

  const handleDismissAlert = useCallback(async (alertId: string) => {
    const success = await dismissAlert(alertId);
    if (!success) {
      console.error('Failed to dismiss alert:', alertId);
    }
  }, [dismissAlert]);

  // Table configuration
  const tableColumns = [
    {
      key: 'timestamp',
      label: 'Time',
      sortable: true,
      render: formatTimestamp
    },
    {
      key: 'sensor',
      label: 'Sensor',
      sortable: true
    },
    {
      key: 'value',
      label: 'Value',
      sortable: true,
      render: (value: number, row: any) =>
        `${value.toFixed(2)} ${row.sensor === 'flow' ? 'L/s' : 'bar'}`
    },
    {
      key: 'status',
      label: 'Status',
      render: (value: number, row: any) => getStatusIcon(row.sensor, value)
    }
  ];

  // Generate table data from sensor readings
  const tableData = useMemo(() => {
    const data: TableRow[] = [];

    // Add current readings
    if (readings.flow?.value !== null && readings.flow?.timestamp) {
      data.push({
        timestamp: readings.flow.timestamp,
        sensor: 'flow',
        value: readings.flow.value,
        status: getSensorStatus('flow', readings.flow.value)
      });
    }

    if (readings.pressure?.value !== null && readings.pressure?.timestamp) {
      data.push({
        timestamp: readings.pressure.timestamp,
        sensor: 'pressure',
        value: readings.pressure.value,
        status: getSensorStatus('pressure', readings.pressure.value)
      });
    }

    // Add recent historical data
    const recentFlow = flowHistory.slice(-5);
    const recentPressure = pressureHistory.slice(-5);

    recentFlow.forEach(point => {
      data.push({
        timestamp: point.timestamp,
        sensor: 'flow',
        value: point.value,
        status: getSensorStatus('flow', point.value)
      });
    });

    recentPressure.forEach(point => {
      data.push({
        timestamp: point.timestamp,
        sensor: 'pressure',
        value: point.value,
        status: getSensorStatus('pressure', point.value)
      });
    });

    // Sort by timestamp (most recent first) and limit results
    return data
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, RECENT_READINGS_COUNT);
  }, [readings, flowHistory, pressureHistory]);

  return (
    <DashboardLayout>
      <div className="dashboard-grid">
        {/* Key Metrics Row */}
        <div className="metrics-row">
          <MetricsCard
            title="Flow Rate"
            value={readings.flow?.value || 0}
            unit="L/s"
            status={getMetricsStatus('flow', readings.flow?.value || null)}
            change={readings.flow?.value ? 2.1 : undefined}
            changeLabel="vs last hour"
          />
          <MetricsCard
            title="Pressure"
            value={readings.pressure?.value || 0}
            unit="bar"
            status={getMetricsStatus('pressure', readings.pressure?.value || null)}
            change={readings.pressure?.value ? -1.2 : undefined}
            changeLabel="vs last hour"
          />
          <MetricsCard
            title="System Uptime"
            value="99.9"
            unit="%"
            status="success"
            changeLabel="Last 24h"
          />
          <MetricsCard
            title="Active Alerts"
            value={alerts.length}
            status={alerts.length > 0 ? 'warning' : 'success'}
            changeLabel="Requires attention"
          />
        </div>

        {/* Charts Row */}
        <div className="charts-row">
          <SensorChart
            data={flowHistory}
            title="Flow Rate Trend"
            unit="L/s"
            color="#3182ce"
          />
          <SensorChart
            data={pressureHistory}
            title="Pressure Trend"
            unit="bar"
            color="#38a169"
          />
        </div>

        {/* Main Content Row */}
        <div className="main-content-row">
          <div className="monitoring-section">
            <MonitoringContainer />
          </div>

          <div className="sidebar">
            <AlertsPanel
              alerts={alerts}
              onAcknowledgeAlert={handleAcknowledgeAlert}
              onDismissAlert={handleDismissAlert}
            />

            <SystemStatus
              components={systemComponents}
              overallStatus="healthy"
              uptime={86400} // 24 hours in seconds
            />
          </div>
        </div>

        {/* Data Table */}
        <div className="table-row">
          <DataTable
            title="Recent Sensor Readings"
            columns={tableColumns}
            data={tableData}
            pageSize={TABLE_PAGE_SIZE}
          />
        </div>
      </div>
    </DashboardLayout>
  );
}

export default App;
