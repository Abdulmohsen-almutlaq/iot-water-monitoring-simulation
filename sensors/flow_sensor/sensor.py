import time
import random
import requests
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

MONITORING_URL = 'http://monitoring_service:5000/data'

def generate_flow_rate():
    # Normal flow: 1-5 liters/second
    # Anomaly: sometimes 0-0.5 (low flow, possible leak)
    if random.random() < 0.1:  # 10% chance of anomaly
        return round(random.uniform(0, 0.5), 2)
    else:
        return round(random.uniform(1, 5), 2)

def send_data(sensor_type, value):
    data = {
        'sensor': sensor_type,
        'value': value,
        'timestamp': time.time()
    }
    try:
        response = requests.post(MONITORING_URL, json=data, timeout=5)
        if response.status_code == 200:
            logging.info(f"Sent {sensor_type} data: {value}")
        else:
            logging.error(f"Failed to send data: {response.status_code}")
    except requests.exceptions.RequestException as e:
        logging.error(f"Error sending data: {e}")

if __name__ == "__main__":
    logging.info("Flow sensor starting...")
    while True:
        flow_rate = generate_flow_rate()
        send_data('flow', flow_rate)
        time.sleep(2)  # Send every 2 seconds