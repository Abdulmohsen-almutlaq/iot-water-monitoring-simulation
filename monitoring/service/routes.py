"""
Flask routes for IoT Monitoring API
"""
import time
from flask import Blueprint, request, jsonify
from services import AlertService, SensorService, AnomalyDetectionService

# Create blueprint
api_bp = Blueprint('api', __name__)

@api_bp.route('/data', methods=['GET', 'POST'])
def handle_data():
    """Handle sensor data GET (retrieve current readings and alerts) and POST (receive sensor data)"""
    if request.method == 'GET':
        # Return current readings and all alerts
        current_readings = SensorService.get_current_readings()
        alerts = AlertService.get_all_alerts()

        return jsonify({
            'readings': current_readings.to_dict(),
            'alerts': [alert.to_dict() for alert in alerts]
        })

    else:  # POST
        try:
            data = request.get_json()
            if not data:
                return jsonify({'error': 'No data provided'}), 400

            sensor = data.get('sensor')
            value = data.get('value')
            timestamp = data.get('timestamp', time.time())

            if sensor not in ['flow', 'pressure']:
                return jsonify({'error': 'Invalid sensor type'}), 400

            if not isinstance(value, (int, float)):
                return jsonify({'error': 'Invalid value'}), 400

            # Update sensor reading
            if SensorService.update_reading(sensor, value, timestamp):
                # Check for anomalies and create alerts
                AnomalyDetectionService.check_and_create_alerts(sensor, value)
                return jsonify({'status': 'ok'}), 200
            else:
                return jsonify({'error': 'Failed to save reading'}), 500

        except Exception as e:
            print(f"Error processing data: {e}")
            return jsonify({'error': 'Internal server error'}), 500

@api_bp.route('/alerts/<alert_id>/acknowledge', methods=['POST'])
def acknowledge_alert(alert_id):
    """Acknowledge an alert"""
    if AlertService.acknowledge_alert(alert_id):
        return jsonify({'status': 'acknowledged'}), 200
    else:
        return jsonify({'error': 'Alert not found'}), 404

@api_bp.route('/alerts/<alert_id>/dismiss', methods=['POST'])
def dismiss_alert(alert_id):
    """Dismiss an alert"""
    if AlertService.dismiss_alert(alert_id):
        return jsonify({'status': 'dismissed'}), 200
    else:
        return jsonify({'error': 'Alert not found'}), 404

@api_bp.route('/history/<sensor>', methods=['GET'])
def get_sensor_history(sensor):
    """Get historical sensor readings"""
    if sensor not in ['flow', 'pressure']:
        return jsonify({'error': 'Invalid sensor type'}), 400

    limit = request.args.get('limit', 100, type=int)
    readings = SensorService.get_sensor_history(sensor, limit)

    return jsonify({
        'sensor': sensor,
        'readings': [reading.to_dict() for reading in readings]
    })

@api_bp.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': time.time()
    })