import time
import random
import requests
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

MONITORING_URL = 'http://monitoring_service:5000/data'

def generate_pressure():
    # Normal pressure: 1-3 bar
    # Anomaly: sometimes 4-6 bar (high pressure, possible burst)
    if random.random() < 0.1:  # 10% chance of anomaly
        return round(random.uniform(4, 6), 2)
    else:
        return round(random.uniform(1, 3), 2)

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
    logging.info("Pressure sensor starting...")
    while True:
        pressure = generate_pressure()
        send_data('pressure', pressure)
        time.sleep(2)  # Send every 2 seconds