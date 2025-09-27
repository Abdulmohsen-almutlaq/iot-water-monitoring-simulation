"""
Business logic services for IoT Monitoring
"""
import time
import logging
from typing import List, Optional
from database import get_db_connection
from models import Alert, SensorReading, CurrentReadings

# Constants
FLOW_LOW_THRESHOLD = 0.5
PRESSURE_HIGH_THRESHOLD = 4.0

class AlertService:
    """Service for managing alerts"""

    @staticmethod
    def get_all_alerts() -> List[Alert]:
        """Get all alerts from database"""
        conn = get_db_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute('SELECT * FROM alerts ORDER BY timestamp DESC')
                rows = cursor.fetchall()
                return [Alert.from_db_row(row) for row in rows]
        finally:
            conn.close()

    @staticmethod
    def create_alert(alert_id: str, alert_type: str, title: str, message: str, sensor: Optional[str] = None) -> bool:
        """Create a new alert"""
        conn = get_db_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute('''
                    INSERT INTO alerts (id, type, title, message, sensor, timestamp)
                    VALUES (%s, %s, %s, %s, %s, %s)
                    ON CONFLICT (id) DO NOTHING
                ''', (alert_id, alert_type, title, message, sensor, time.time()))
                success = cursor.rowcount > 0
                if success:
                    conn.commit()
                    logging.info(f"ALERT CREATED: {title} - {message}")
                return success
        except Exception as e:
            conn.rollback()
            logging.error(f"Error creating alert: {e}")
            return False
        finally:
            conn.close()

    @staticmethod
    def acknowledge_alert(alert_id: str) -> bool:
        """Mark an alert as acknowledged"""
        conn = get_db_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute('UPDATE alerts SET acknowledged = TRUE WHERE id = %s', (alert_id,))
                success = cursor.rowcount > 0
                if success:
                    conn.commit()
                    logging.info(f"ALERT ACKNOWLEDGED: {alert_id}")
                return success
        except Exception as e:
            conn.rollback()
            logging.error(f"Error acknowledging alert: {e}")
            return False
        finally:
            conn.close()

    @staticmethod
    def dismiss_alert(alert_id: str) -> bool:
        """Remove an alert from database"""
        conn = get_db_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute('DELETE FROM alerts WHERE id = %s', (alert_id,))
                success = cursor.rowcount > 0
                if success:
                    conn.commit()
                    logging.info(f"ALERT DISMISSED: {alert_id}")
                return success
        except Exception as e:
            conn.rollback()
            logging.error(f"Error dismissing alert: {e}")
            return False
        finally:
            conn.close()

class SensorService:
    """Service for managing sensor data"""

    # In-memory storage for current readings (could be moved to Redis for production)
    _current_readings = {'flow': None, 'pressure': None}

    @staticmethod
    def update_reading(sensor: str, value: float, timestamp: float) -> bool:
        """Update current sensor reading and save to database"""
        if sensor not in ['flow', 'pressure']:
            return False

        # Update in-memory storage
        SensorService._current_readings[sensor] = SensorReading(
            id=None, sensor=sensor, value=value, timestamp=timestamp
        )

        # Save to database
        conn = get_db_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute('''
                    INSERT INTO sensor_readings (sensor, value, timestamp)
                    VALUES (%s, %s, %s)
                ''', (sensor, value, timestamp))
                conn.commit()
                logging.info(f"Sensor reading saved: {sensor} = {value}")
                return True
        except Exception as e:
            conn.rollback()
            logging.error(f"Error saving sensor reading: {e}")
            return False
        finally:
            conn.close()

    @staticmethod
    def get_current_readings() -> CurrentReadings:
        """Get current sensor readings"""
        return CurrentReadings(
            flow=SensorService._current_readings['flow'],
            pressure=SensorService._current_readings['pressure']
        )

    @staticmethod
    def get_sensor_history(sensor: str, limit: int = 100) -> List[SensorReading]:
        """Get historical sensor readings"""
        if sensor not in ['flow', 'pressure']:
            return []

        conn = get_db_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute('''
                    SELECT id, sensor, value, timestamp
                    FROM sensor_readings
                    WHERE sensor = %s
                    ORDER BY timestamp DESC
                    LIMIT %s
                ''', (sensor, min(limit, 1000)))
                rows = cursor.fetchall()
                return [SensorReading.from_db_row(row) for row in rows]
        finally:
            conn.close()

class AnomalyDetectionService:
    """Service for detecting sensor anomalies and creating alerts"""

    @staticmethod
    def check_and_create_alerts(sensor: str, value: float) -> None:
        """Check sensor reading for anomalies and create alerts if needed"""
        if sensor == 'flow' and value < FLOW_LOW_THRESHOLD:
            alert_id = 'flow-leak'
            AlertService.create_alert(
                alert_id=alert_id,
                alert_type='error',
                title='Leak Detected',
                message=f'Flow rate of {value:.2f} L/s indicates possible leak',
                sensor=sensor
            )

        elif sensor == 'pressure' and value > PRESSURE_HIGH_THRESHOLD:
            alert_id = 'pressure-burst'
            AlertService.create_alert(
                alert_id=alert_id,
                alert_type='warning',
                title='High Pressure Alert',
                message=f'Pressure of {value:.2f} bar indicates possible burst',
                sensor=sensor
            )