# Fault Management Strategy

This IoT water monitoring system implements a comprehensive fault management strategy with three key pillars:

## Fault Avoidance (80% effort)
Input validation and strong typing ensure sensor values are within safe limits. Design patterns and code reviews reduce programming errors.

```python
# Type-safe data validation
@dataclass
class SensorReading:
    sensor: str
    value: float

    def validate(self) -> bool:
        return self.sensor in ['flow', 'pressure'] and self.value >= 0

# API input validation
if sensor not in ['flow', 'pressure']:
    return jsonify({'error': 'Invalid sensor type'}), 400
```

## Fault Detection (15% effort)
Continuous monitoring, logging, and testing strategies allow quick identification of leaks, bursts, or abnormal values.

```python
# Anomaly detection thresholds
FLOW_LOW_THRESHOLD = 0.5      # L/s - potential leak
PRESSURE_HIGH_THRESHOLD = 4.0  # bar - potential burst

# Real-time monitoring
if sensor == 'flow' and value < FLOW_LOW_THRESHOLD:
    logging.warning(f"Low flow detected: {value} L/s")
    create_alert('warning', 'Potential leak detected')
```

## Fault Tolerance (5% effort)
Redundancy is added by running two sensor containers. If one fails, the other continues to send data, ensuring monitoring does not stop completely.

```yaml
# Dual sensor containers with health checks
services:
  flow_sensor:
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "python", "-c", "import requests; requests.get('http://monitoring_service:5000/health')"]
      interval: 30s
      retries: 3

  pressure_sensor:
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "python", "-c", "import requests; requests.get('http://monitoring_service:5000/health')"]
      interval: 30s
      retries: 3
```