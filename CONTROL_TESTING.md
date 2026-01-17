# Testing Control Signals for LED/Relay Control

## How Control Signals Work

The dashboard sends control signals via the `/api/control` endpoint. Here's how to integrate with your IoT device:

## 🔍 Debugging Control Signals

### 1. Check if Control Signal is Being Sent

Open browser console (F12) and watch the Network tab while toggling switches.

Or test manually:

```bash
# Toggle relay 1 ON
curl -X POST http://localhost:3000/api/control \
  -H "Content-Type: application/json" \
  -d '{"relay1":true,"relay2":false,"relay3":false,"relay4":false}'

# Check current state
curl http://localhost:3000/api/control
```

You should see:
```json
{
  "relay1": true,
  "relay2": false,
  "relay3": false,
  "relay4": false
}
```

## 🔌 IoT Device Integration

### Arduino/ESP8266/ESP32 Example

```cpp
#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <ArduinoJson.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* serverUrl = "http://192.168.1.XXX:3000/api/control";

// LED/Relay pins
#define RELAY1_PIN D1
#define RELAY2_PIN D2
#define RELAY3_PIN D3
#define RELAY4_PIN D4

void setup() {
  Serial.begin(115200);
  
  // Setup pins
  pinMode(RELAY1_PIN, OUTPUT);
  pinMode(RELAY2_PIN, OUTPUT);
  pinMode(RELAY3_PIN, OUTPUT);
  pinMode(RELAY4_PIN, OUTPUT);
  
  // Connect to WiFi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConnected to WiFi");
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    WiFiClient client;
    
    http.begin(client, serverUrl);
    int httpCode = http.GET();
    
    if (httpCode == 200) {
      String payload = http.getString();
      
      // Parse JSON
      StaticJsonDocument<200> doc;
      deserializeJson(doc, payload);
      
      // Update relays based on server response
      digitalWrite(RELAY1_PIN, doc["relay1"] ? HIGH : LOW);
      digitalWrite(RELAY2_PIN, doc["relay2"] ? HIGH : LOW);
      digitalWrite(RELAY3_PIN, doc["relay3"] ? HIGH : LOW);
      digitalWrite(RELAY4_PIN, doc["relay4"] ? HIGH : LOW);
      
      Serial.println("Control state updated:");
      Serial.print("Relay1: "); Serial.println(doc["relay1"].as<bool>());
      Serial.print("Relay2: "); Serial.println(doc["relay2"].as<bool>());
      Serial.print("Relay3: "); Serial.println(doc["relay3"].as<bool>());
      Serial.print("Relay4: "); Serial.println(doc["relay4"].as<bool>());
    } else {
      Serial.print("HTTP Error: ");
      Serial.println(httpCode);
    }
    
    http.end();
  }
  
  delay(5000); // Poll every 5 seconds
}
```

### Python Script for Testing

```python
import requests
import time

API_URL = 'http://localhost:3000/api/control'

def check_control_state():
    """Check current control state"""
    try:
        response = requests.get(API_URL)
        if response.ok:
            state = response.json()
            print(f"Current State: {state}")
            
            # Here you would control your GPIO pins
            # For example with RPi.GPIO:
            # import RPi.GPIO as GPIO
            # GPIO.output(17, GPIO.HIGH if state['relay1'] else GPIO.LOW)
            # GPIO.output(18, GPIO.HIGH if state['relay2'] else GPIO.LOW)
            # etc...
            
            return state
    except Exception as e:
        print(f"Error: {e}")
    return None

def main():
    print("Monitoring control signals...")
    while True:
        check_control_state()
        time.sleep(5)  # Check every 5 seconds

if __name__ == '__main__':
    main()
```

## 🐛 Troubleshooting LED Not Turning On

### 1. Verify API is Working
```bash
# Send control signal
curl -X POST http://localhost:3000/api/control \
  -H "Content-Type: application/json" \
  -d '{"relay1":true,"relay2":false,"relay3":false,"relay4":false}'

# Verify it was saved
curl http://localhost:3000/api/control
```

### 2. Check Network Connection
- Make sure your IoT device is on the same network
- Replace `localhost` with your computer's IP address (e.g., `192.168.1.112`)
- Test connectivity: `ping 192.168.1.112` from your IoT device

### 3. Check IoT Device Code
- Is your device polling `/api/control` regularly?
- Is it parsing the JSON correctly?
- Are GPIO pins configured correctly?
- Check serial monitor for error messages

### 4. Hardware Check
- Test LED with simple blink code first
- Check wiring (GPIO → Resistor → LED → Ground)
- Verify voltage levels (3.3V or 5V depending on device)
- If using relay, check if it requires active HIGH or LOW

### 5. Common Issues

**Issue**: LED doesn't respond
- **Solution**: Make sure polling interval matches (5 seconds recommended)
- **Solution**: Check if using correct IP (not localhost if on different device)

**Issue**: API returns 404
- **Solution**: Make sure dev server is running: `bun dev`
- **Solution**: Check URL is correct: `http://YOUR_IP:3000/api/control`

**Issue**: Connection timeout
- **Solution**: Check firewall settings
- **Solution**: Make sure port 3000 is accessible

## 📡 Network Configuration

### Find Your Computer's IP Address

**Linux/Mac:**
```bash
ip addr show | grep inet
# or
ifconfig | grep inet
```

**Windows:**
```bash
ipconfig
```

Use this IP instead of `localhost` in your IoT device code.

### Example URLs

Instead of:
```
http://localhost:3000/api/control
```

Use:
```
http://192.168.1.112:3000/api/control  # Replace with your actual IP
```

## 🧪 Quick Test Script

Save this as `test-control.sh`:

```bash
#!/bin/bash

SERVER="http://localhost:3000"

echo "=== Testing Control API ==="
echo ""

echo "1. Turning relay1 ON..."
curl -X POST $SERVER/api/control \
  -H "Content-Type: application/json" \
  -d '{"relay1":true,"relay2":false,"relay3":false,"relay4":false}'
echo -e "\n"

sleep 2

echo "2. Getting current state..."
curl $SERVER/api/control
echo -e "\n"

sleep 2

echo "3. Turning relay2 ON..."
curl -X POST $SERVER/api/control \
  -H "Content-Type: application/json" \
  -d '{"relay1":false,"relay2":true,"relay3":false,"relay4":false}'
echo -e "\n"

sleep 2

echo "4. Getting current state..."
curl $SERVER/api/control
echo -e "\n"

echo "=== Test Complete ==="
```

Run with:
```bash
chmod +x test-control.sh
./test-control.sh
```

## 💡 Integration Checklist

- [ ] Server is running (`bun dev`)
- [ ] Can access dashboard at http://localhost:3000/dashboard
- [ ] Toggle switches work in browser
- [ ] `/api/control` GET returns current state
- [ ] `/api/control` POST updates state
- [ ] IoT device is connected to same network
- [ ] IoT device can reach server (ping test)
- [ ] IoT device polls every 5 seconds
- [ ] GPIO pins are correctly configured
- [ ] LED/Relay wiring is correct
- [ ] Serial monitor shows updates (for debugging)

## 🔧 Example Output

When working correctly, your IoT device serial monitor should show:
```
Connected to WiFi
Control state updated:
Relay1: 1
Relay2: 0
Relay3: 0
Relay4: 0
[5 seconds later]
Control state updated:
Relay1: 1
Relay2: 0
Relay3: 0
Relay4: 0
```

---

If you're still having issues, check:
1. Is the dashboard toggle switch actually changing color when clicked?
2. Is the browser console showing any errors?
3. Is your IoT device code actually running and polling?
4. Can you ping your server from the IoT device?
