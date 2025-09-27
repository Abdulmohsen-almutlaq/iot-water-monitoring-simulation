import React from 'react';
import './DashboardLayout.css';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  title = "IoT Water Monitoring Dashboard",
  className = ""
}) => {
  return (
    <div className={`dashboard-layout ${className}`}>
      <header className="dashboard-header">
        <div className="dashboard-title">
          <h1>{title}</h1>
          <div className="dashboard-subtitle">
            Real-time monitoring and analytics for water systems
          </div>
        </div>
        <div className="dashboard-actions">
          <div className="status-indicator">
            <span className="status-dot status-active"></span>
            System Online
          </div>
        </div>
      </header>

      <main className="dashboard-content">
        {children}
      </main>

      <footer className="dashboard-footer">
        <div className="footer-content">
          <span>IoT Water Monitoring System</span>
          <span>Last updated: {new Date().toLocaleTimeString()}</span>
        </div>
      </footer>
    </div>
  );
};

export default DashboardLayout;