#!/usr/bin/env python3
"""
Test script to simulate IoT device sending energy usage data
This sends random energy values to the API every 3 seconds
"""

import requests
import random
import time
import json
from datetime import datetime

API_URL = 'http://localhost:3000/api/usage'
DEVICE_ID = 'device-001'
INTERVAL_SEC = 3  # Send data every 3 seconds

def random_energy(min_val=0, max_val=100):
    """Generate random energy value between min and max"""
    return random.randint(min_val, max_val)

def send_usage_data():
    """Send usage data to the API"""
    data = {
        'deviceId': DEVICE_ID,
        'l1': random_energy(10, 50),
        'l2': random_energy(15, 60),
        'l3': random_energy(20, 70),
        'l4': random_energy(5, 40),
    }
    
    try:
        response = requests.post(
            API_URL,
            headers={'Content-Type': 'application/json'},
            json=data
        )
        
        if response.ok:
            result = response.json()
            timestamp = datetime.now().strftime('%H:%M:%S')
            print(f'[{timestamp}] ✓ Data sent successfully: {data}')
            print(f'            Server response: {result["record"]}')
        else:
            print(f'✗ Failed to send data: {response.status_code} {response.reason}')
    
    except Exception as e:
        print(f'✗ Error sending data: {str(e)}')

def main():
    """Main function"""
    print('=== IoT Device Simulator (Python) ===')
    print(f'Device ID: {DEVICE_ID}')
    print(f'API URL: {API_URL}')
    print(f'Interval: {INTERVAL_SEC} seconds')
    print('Press Ctrl+C to stop\n')
    
    try:
        while True:
            send_usage_data()
            time.sleep(INTERVAL_SEC)
    except KeyboardInterrupt:
        print('\n\nSimulator stopped.')

if __name__ == '__main__':
    main()
