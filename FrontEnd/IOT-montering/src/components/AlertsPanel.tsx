import React from 'react';
import './AlertsPanel.css';
import type { Alert } from '../services/apiService';

interface AlertsPanelProps {
  alerts: Alert[];
  onAcknowledgeAlert?: (alertId: string) => void;
  onDismissAlert?: (alertId: string) => void;
  maxHeight?: string;
  className?: string;
}

const AlertsPanel: React.FC<AlertsPanelProps> = ({
  alerts,
  onAcknowledgeAlert,
  onDismissAlert,
  maxHeight = '400px',
  className = ''
}) => {

  const getAlertIcon = (type: Alert['type']) => {
    switch (type) {
      case 'warning': return '⚠️';
      case 'error': return '🚨';
      case 'success': return '✅';
      case 'info': return 'ℹ️';
      default: return '📢';
    }
  };

  const getAlertColor = (type: Alert['type']) => {
    switch (type) {
      case 'warning': return '#ed8936';
      case 'error': return '#e53e3e';
      case 'success': return '#38a169';
      case 'info': return '#3182ce';
      default: return '#718096';
    }
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return date.toLocaleDateString();
  };

  const activeAlerts = alerts.filter(alert => !alert.acknowledged);
  const acknowledgedAlerts = alerts.filter(alert => alert.acknowledged);

  return (
    <div className={`alerts-panel ${className}`}>
      <div className="alerts-header">
        <h3>System Alerts</h3>
        <div className="alerts-summary">
          <span className="active-count">{activeAlerts.length} active</span>
          {acknowledgedAlerts.length > 0 && (
            <span className="acknowledged-count">
              {acknowledgedAlerts.length} acknowledged
            </span>
          )}
        </div>
      </div>

      <div className="alerts-content" style={{ maxHeight }}>
        {alerts.length === 0 ? (
          <div className="no-alerts">
            <div className="no-alerts-icon">✅</div>
            <p>All systems operating normally</p>
          </div>
        ) : (
          <div className="alerts-list">
            {activeAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`alert-item ${alert.type} ${alert.acknowledged ? 'acknowledged' : 'active'}`}
              >
                <div className="alert-icon" style={{ color: getAlertColor(alert.type) }}>
                  {getAlertIcon(alert.type)}
                </div>

                <div className="alert-content">
                  <div className="alert-header">
                    <h4 className="alert-title">{alert.title}</h4>
                    <span className="alert-timestamp">
                      {formatTimestamp(alert.timestamp)}
                    </span>
                  </div>

                  <p className="alert-message">{alert.message}</p>

                  {alert.sensor && (
                    <div className="alert-sensor">
                      Sensor: {alert.sensor}
                    </div>
                  )}
                </div>

                <div className="alert-actions">
                  {!alert.acknowledged && onAcknowledgeAlert && (
                    <button
                      className="alert-action acknowledge"
                      onClick={() => onAcknowledgeAlert(alert.id)}
                      title="Acknowledge alert"
                    >
                      ✓
                    </button>
                  )}

                  {onDismissAlert && (
                    <button
                      className="alert-action dismiss"
                      onClick={() => onDismissAlert(alert.id)}
                      title="Dismiss alert"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            ))}

            {acknowledgedAlerts.length > 0 && (
              <div className="acknowledged-section">
                <h4>Acknowledged Alerts</h4>
                {acknowledgedAlerts.slice(0, 3).map((alert) => (
                  <div key={alert.id} className="alert-item acknowledged">
                    <div className="alert-icon" style={{ color: '#718096' }}>
                      ✓
                    </div>
                    <div className="alert-content">
                      <div className="alert-header">
                        <h4 className="alert-title">{alert.title}</h4>
                        <span className="alert-timestamp">
                          {formatTimestamp(alert.timestamp)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                {acknowledgedAlerts.length > 3 && (
                  <div className="show-more">
                    +{acknowledgedAlerts.length - 3} more acknowledged alerts
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertsPanel;