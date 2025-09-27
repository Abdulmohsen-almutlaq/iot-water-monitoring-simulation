# IoT Water Monitoring Simulation

This project simulates an IoT-based water monitoring system using Docker containers. It includes two sensor containers (flow and pressure) and a monitoring service that detects anomalies like leaks and bursts.

## Components

- **Flow Sensor**: Simulates a water flow sensor generating random flow rates (liters/second).
- **Pressure Sensor**: Simulates a water pressure sensor generating random pressure values (bar).
- **Monitoring Service**: Receives data from sensors, logs readings, and alerts on abnormal values.

## Prerequisites

- Docker
- Docker Compose

## Setup and Run

1. Clone the repository:
   ```bash
   git clone https://github.com/Abdulmohsen-almutlaq/iot-water-monitoring-simulation.git
   cd iot-water-monitoring-simulation
   ```

2. Build and start the services:
   ```bash
   docker-compose up --build
   ```

3. The monitoring service will be available at `http://localhost:5000`.

4. View logs in the terminal to see sensor data and alerts.

## Stopping the Simulation

```bash
docker-compose down
```

## Anomaly Detection

- **Leak Alert**: Triggered when flow rate < 0.5 L/s
- **Burst Alert**: Triggered when pressure > 4.0 bar

Anomalies occur randomly in 10% of readings for simulation purposes.

## Architecture

The system uses HTTP for communication between containers. Sensors send POST requests to the monitoring service every 2 seconds.