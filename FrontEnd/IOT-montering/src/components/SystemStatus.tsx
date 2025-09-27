import React from 'react';
import './SystemStatus.css';

interface SystemComponent {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'warning' | 'error';
  lastSeen?: number;
  message?: string;
}

interface SystemStatusProps {
  components: SystemComponent[];
  overallStatus?: 'healthy' | 'warning' | 'error' | 'offline';
  uptime?: number; // in seconds
  className?: string;
}

const SystemStatus: React.FC<SystemStatusProps> = ({
  components,
  overallStatus,
  uptime,
  className = ''
}) => {
  const getStatusColor = (status: SystemComponent['status']) => {
    switch (status) {
      case 'online': return '#38a169';
      case 'warning': return '#ed8936';
      case 'error': return '#e53e3e';
      case 'offline': return '#a0aec0';
      default: return '#a0aec0';
    }
  };

  const getStatusIcon = (status: SystemComponent['status']) => {
    switch (status) {
      case 'online': return '🟢';
      case 'warning': return '🟡';
      case 'error': return '🔴';
      case 'offline': return '⚫';
      default: return '⚫';
    }
  };

  const getOverallStatus = () => {
    if (overallStatus) return overallStatus;

    if (components.some(c => c.status === 'error')) return 'error';
    if (components.some(c => c.status === 'warning')) return 'warning';
    if (components.some(c => c.status === 'offline')) return 'offline';
    if (components.every(c => c.status === 'online')) return 'healthy';
    return 'warning';
  };

  const formatUptime = (seconds?: number) => {
    if (!seconds) return 'Unknown';

    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const formatLastSeen = (timestamp?: number) => {
    if (!timestamp) return 'Never';

    const now = Date.now() / 1000;
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
    return `${Math.floor(minutes / 1440)}d ago`;
  };

  const status = getOverallStatus();
  const statusConfig = {
    healthy: { color: '#38a169', icon: '✅', text: 'All Systems Operational' },
    warning: { color: '#ed8936', icon: '⚠️', text: 'Some Systems Need Attention' },
    error: { color: '#e53e3e', icon: '🚨', text: 'Critical System Issues' },
    offline: { color: '#a0aec0', icon: '❌', text: 'Systems Offline' }
  };

  const currentStatus = statusConfig[status];

  return (
    <div className={`system-status ${className}`}>
      <div className="status-header">
        <div className="overall-status">
          <div
            className="status-indicator"
            style={{ backgroundColor: currentStatus.color }}
          >
            <span className="status-icon">{currentStatus.icon}</span>
          </div>
          <div className="status-info">
            <h3>System Status</h3>
            <p className="status-text">{currentStatus.text}</p>
          </div>
        </div>

        {uptime && (
          <div className="uptime-info">
            <span className="uptime-label">Uptime</span>
            <span className="uptime-value">{formatUptime(uptime)}</span>
          </div>
        )}
      </div>

      <div className="components-list">
        {components.map((component) => (
          <div key={component.id} className="component-item">
            <div className="component-info">
              <div
                className="component-status"
                style={{ color: getStatusColor(component.status) }}
              >
                {getStatusIcon(component.status)}
              </div>
              <div className="component-details">
                <h4 className="component-name">{component.name}</h4>
                {component.lastSeen && (
                  <span className="component-last-seen">
                    Last seen: {formatLastSeen(component.lastSeen)}
                  </span>
                )}
              </div>
            </div>

            {component.message && (
              <div className="component-message">
                {component.message}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SystemStatus;