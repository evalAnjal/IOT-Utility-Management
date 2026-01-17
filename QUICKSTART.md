# Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Start the Server
```bash
bun dev
```
The server will start at http://localhost:3000

### Step 2: Open the Dashboard
Click the browser or navigate to:
- **Home**: http://localhost:3000
- **Dashboard**: http://localhost:3000/dashboard

### Step 3: Generate Test Data
Open a new terminal and run:
```bash
node simulate-device.js
```

That's it! You should now see the chart updating with live data.

---

## 📍 Quick Navigation

- **View Home Page**: http://localhost:3000
- **View Dashboard**: http://localhost:3000/dashboard
- **API Endpoints**:
  - POST http://localhost:3000/api/usage
  - GET http://localhost:3000/api/usage
  - POST http://localhost:3000/api/control
  - GET http://localhost:3000/api/control

---

## 🧪 Quick Test with cURL

### Send test data:
```bash
curl -X POST http://localhost:3000/api/usage \
  -H "Content-Type: application/json" \
  -d '{"deviceId":"test","l1":25,"l2":30,"l3":45,"l4":20}'
```

### Toggle relays:
```bash
curl -X POST http://localhost:3000/api/control \
  -H "Content-Type: application/json" \
  -d '{"relay1":true,"relay2":true,"relay3":false,"relay4":false}'
```

---

## 📦 What's Included

✅ **4 API Routes** (usage & control)  
✅ **Dashboard with Chart** (Recharts)  
✅ **Relay Controls** (4 toggle switches)  
✅ **Auto-refresh** (10s for data, 5s for controls)  
✅ **Device Simulator** (Node.js & Python)  
✅ **Complete Documentation**  

---

## ❓ Need Help?

- Read `README.md` for full documentation
- Read `PROJECT_SUMMARY.md` for technical details
- Check the console for any errors
- Make sure port 3000 is available

---

**Enjoy your IoT Dashboard! 🎉**
