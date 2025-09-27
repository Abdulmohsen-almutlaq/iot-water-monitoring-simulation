"""
Data models for IoT Monitoring Service
"""
from dataclasses import dataclass
from typing import Optional
from datetime import datetime

@dataclass
class Alert:
    """Alert model"""
    id: str
    type: str  # 'warning', 'error', 'info', 'success'
    title: str
    message: str
    sensor: Optional[str]
    timestamp: float
    acknowledged: bool = False

    @classmethod
    def from_db_row(cls, row) -> 'Alert':
        """Create Alert from database row"""
        return cls(
            id=row['id'],
            type=row['type'],
            title=row['title'],
            message=row['message'],
            sensor=row['sensor'],
            timestamp=row['timestamp'],
            acknowledged=bool(row['acknowledged'])
        )

    def to_dict(self) -> dict:
        """Convert to dictionary for JSON response"""
        return {
            'id': self.id,
            'type': self.type,
            'title': self.title,
            'message': self.message,
            'sensor': self.sensor,
            'timestamp': self.timestamp,
            'acknowledged': self.acknowledged
        }

@dataclass
class SensorReading:
    """Sensor reading model"""
    id: Optional[int]
    sensor: str  # 'flow' or 'pressure'
    value: float
    timestamp: float

    @classmethod
    def from_db_row(cls, row) -> 'SensorReading':
        """Create SensorReading from database row"""
        return cls(
            id=row['id'],
            sensor=row['sensor'],
            value=row['value'],
            timestamp=row['timestamp']
        )

    def to_dict(self) -> dict:
        """Convert to dictionary for JSON response"""
        return {
            'id': self.id,
            'sensor': self.sensor,
            'value': self.value,
            'timestamp': self.timestamp
        }

@dataclass
class CurrentReadings:
    """Current sensor readings"""
    flow: Optional[SensorReading]
    pressure: Optional[SensorReading]

    def to_dict(self) -> dict:
        """Convert to dictionary for JSON response"""
        return {
            'flow': self.flow.to_dict() if self.flow else None,
            'pressure': self.pressure.to_dict() if self.pressure else None
        }