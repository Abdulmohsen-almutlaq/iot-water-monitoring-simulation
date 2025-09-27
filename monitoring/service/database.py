"""
Database connection and configuration for IoT Monitoring Service
"""
import os
import psycopg2
from psycopg2.extras import RealDictCursor
import logging

# Database configuration
DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://iot_user:iot_password@localhost:5432/iot_monitoring')

def get_db_connection():
    """Get a database connection with proper configuration"""
    try:
        conn = psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)
        conn.autocommit = False  # Enable transactions
        return conn
    except psycopg2.Error as e:
        logging.error(f"Database connection error: {e}")
        raise

def init_database():
    """Initialize the database and create tables if they don't exist"""
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            # Create alerts table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS alerts (
                    id TEXT PRIMARY KEY,
                    type TEXT NOT NULL,
                    title TEXT NOT NULL,
                    message TEXT NOT NULL,
                    sensor TEXT,
                    timestamp REAL NOT NULL,
                    acknowledged BOOLEAN DEFAULT FALSE
                )
            ''')

            # Create sensor_readings table for historical data
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS sensor_readings (
                    id SERIAL PRIMARY KEY,
                    sensor TEXT NOT NULL,
                    value REAL NOT NULL,
                    timestamp REAL NOT NULL
                )
            ''')

            # Create indexes for better performance
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_alerts_timestamp ON alerts(timestamp)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_sensor_readings_sensor_timestamp ON sensor_readings(sensor, timestamp)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_sensor_readings_timestamp ON sensor_readings(timestamp)')

        conn.commit()
        logging.info("Database initialized successfully")
    except psycopg2.Error as e:
        conn.rollback()
        logging.error(f"Database initialization error: {e}")
        raise
    finally:
        conn.close()

def test_connection():
    """Test database connection"""
    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            cursor.execute('SELECT 1')
        conn.close()
        return True
    except psycopg2.Error:
        return False