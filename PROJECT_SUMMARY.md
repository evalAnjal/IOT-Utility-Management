# IoT Energy Monitor - Project Summary

## ✅ What Has Been Created

### 1. Backend API Routes (App Router)

#### `/app/api/usage/route.ts`
- **POST /api/usage**: Accepts energy usage data from IoT devices
  - Validates: `deviceId`, `l1`, `l2`, `l3`, `l4`
  - Adds server timestamp automatically
  - Stores in in-memory array
  - Returns 200 OK with the created record

- **GET /api/usage**: Returns all stored usage records
  - Returns array of all usage data with timestamps

#### `/app/api/control/route.ts`
- **POST /api/control**: Updates relay control state
  - Accepts: `relay1`, `relay2`, `relay3`, `relay4` (boolean)
  - Updates in-memory state object
  - Returns 200 OK with updated state

- **GET /api/control**: Returns current relay state
  - Returns current state of all 4 relays

### 2. Frontend Dashboard

#### `/app/dashboard/page.tsx`
A complete client-side React component featuring:

**Energy Usage Chart:**
- Line chart using Recharts library
- 4 colored lines representing loads 1-4:
  - Load 1: Blue (#8884d8)
  - Load 2: Green (#82ca9d)
  - Load 3: Yellow (#ffc658)
  - Load 4: Orange (#ff7300)
- X-axis shows formatted timestamps (HH:MM:SS)
- Y-axis shows energy units
- Responsive design with hover tooltips
- Auto-refreshes every 10 seconds

**Relay Controls:**
- 4 custom toggle switches (relay 1-4)
- Visual on/off states with colors:
  - ON: Green (#4CAF50)
  - OFF: Gray (#ccc)
- Status labels showing current state
- Grid layout that adapts to screen size
- Sends POST request immediately on toggle
- Auto-refreshes state every 5 seconds

**Auto-Polling:**
- Usage data: Fetches every 10 seconds
- Control state: Fetches every 5 seconds
- Uses React useEffect hooks with cleanup

### 3. Home Page

#### `/app/page.tsx`
- Beautiful gradient landing page
- "Go to Dashboard" button with hover effects
- Lists all API endpoints
- Modern, responsive design with inline styles

### 4. Testing Tools

#### `simulate-device.js` (Node.js)
- Sends random energy data every 3 seconds
- Simulates IoT device behavior
- Console logging of sent data and responses
- Easy to run: `node simulate-device.js`

#### `simulate-device.py` (Python)
- Same functionality as Node.js version
- Uses requests library
- Run with: `python3 simulate-device.py`
- Requires: `pip install requests`

### 5. Documentation

#### Updated `README.md`
Complete documentation including:
- Feature overview
- Tech stack
- Getting started guide
- All API endpoint documentation with examples
- Project structure
- Data flow explanation
- cURL testing examples
- Known limitations
- Build instructions

## 📁 Final Project Structure

```
iot/
├── app/
│   ├── api/
│   │   ├── control/
│   │   │   └── route.ts          # Relay control API (GET, POST)
│   │   └── usage/
│   │       └── route.ts          # Usage data API (GET, POST)
│   ├── dashboard/
│   │   └── page.tsx              # Main dashboard UI
│   ├── favicon.ico
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home/landing page
├── public/                       # Static assets
├── simulate-device.js            # Node.js device simulator
├── simulate-device.py            # Python device simulator
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript config
├── next.config.ts                # Next.js config
└── README.md                     # Complete documentation
```

## 🎯 All Requirements Met

### ✅ Backend (API Routes)
- [x] POST /api/usage - Accepts and stores usage data
- [x] GET /api/usage - Returns all usage records
- [x] POST /api/control - Updates relay state
- [x] GET /api/control - Returns current relay state
- [x] In-memory storage (no database)
- [x] Server-side timestamps
- [x] Proper App Router structure

### ✅ Frontend Dashboard
- [x] Line chart with Recharts
- [x] 4 separate lines for loads 1-4
- [x] X-axis shows formatted time
- [x] 4 toggle switches for relays
- [x] POST on toggle
- [x] Poll control state every 5 seconds
- [x] Poll usage data every 10 seconds
- [x] Functional React components
- [x] TypeScript

### ✅ Simplicity Constraints
- [x] No authentication
- [x] No database
- [x] No WebSockets
- [x] No MQTT
- [x] No external services
- [x] Uses fetch()
- [x] Readable beginner-friendly code
- [x] Minimal styling (inline styles)

### ✅ Project Quality
- [x] TypeScript throughout
- [x] Proper Next.js 15 App Router usage
- [x] Clean code organization
- [x] Comprehensive README
- [x] Testing scripts included
- [x] No build errors

## 🚀 How to Use

### 1. Start the Development Server
```bash
cd "/home/flameanjal/Desktop/IOT PROJECT/iot"
bun dev
```
Server runs at: http://localhost:3000

### 2. View the Application
- Home page: http://localhost:3000
- Dashboard: http://localhost:3000/dashboard

### 3. Test with Simulator (Optional)
In a new terminal:
```bash
# Node.js version
node simulate-device.js

# OR Python version (requires: pip install requests)
python3 simulate-device.py
```

### 4. Test with cURL
```bash
# Send usage data
curl -X POST http://localhost:3000/api/usage \
  -H "Content-Type: application/json" \
  -d '{"deviceId":"test-device","l1":25,"l2":30,"l3":45,"l4":20}'

# Get usage data
curl http://localhost:3000/api/usage

# Update relays
curl -X POST http://localhost:3000/api/control \
  -H "Content-Type: application/json" \
  -d '{"relay1":true,"relay2":false,"relay3":true,"relay4":false}'

# Get relay state
curl http://localhost:3000/api/control
```

## 🔧 Technical Details

### State Management
- **Usage Data**: Array of objects in `/app/api/usage/route.ts`
- **Control State**: Object in `/app/api/control/route.ts`
- Both persist only while server is running (in-memory)

### Data Flow
1. IoT device → POST /api/usage → Server adds timestamp → Stores in memory
2. Dashboard polls GET /api/usage every 10s → Updates chart
3. User toggles switch → POST /api/control → Updates server state
4. Dashboard polls GET /api/control every 5s → Updates UI
5. IoT device polls GET /api/control → Reads relay states

### Charting
- Library: Recharts 3.6.0
- Chart Type: LineChart with 4 Line components
- Responsive: Uses ResponsiveContainer
- Tooltip: Shows values on hover
- Legend: Identifies each load

### Styling
- Inline styles for simplicity
- No CSS-in-JS library
- No Tailwind classes used
- Clean, modern look with gradients
- Fully responsive

## 📊 Example Data Format

### Usage Record
```json
{
  "deviceId": "device-001",
  "l1": 25,
  "l2": 30,
  "l3": 45,
  "l4": 20,
  "timestamp": "2026-01-15T10:30:00.000Z"
}
```

### Control State
```json
{
  "relay1": true,
  "relay2": false,
  "relay3": true,
  "relay4": false
}
```

## 🎨 UI Features

### Chart
- Auto-scales to data
- Different color for each load
- Time-formatted X-axis
- Grid lines for readability
- Legend with load names
- Tooltip on hover

### Toggle Switches
- Smooth animations
- Color changes (gray → green)
- Sliding indicator
- Status text updates
- Grid layout (responsive)
- Card-style containers with shadows

### Info Messages
- Shows when no data available
- Displays polling intervals
- Clean, modern typography

## ✨ Additional Features

### Error Handling
- API validates required fields
- Returns appropriate error codes
- Try-catch blocks in fetch calls
- Console error logging

### User Experience
- Instant visual feedback on toggle
- Loading states handled gracefully
- Responsive design works on mobile
- Clean, intuitive interface

## 🔄 Next Steps (Optional Enhancements)

If you want to extend this project:
1. Add database (PostgreSQL, MongoDB, etc.)
2. Implement authentication (NextAuth.js)
3. Add WebSocket support for real-time updates
4. Add MQTT client for IoT protocol
5. Store device history per device ID
6. Add data export (CSV, JSON)
7. Add date range filtering
8. Add energy consumption analytics
9. Add alerts/notifications
10. Add multiple device support

## 📝 Notes

- The linting warnings about "setState in effect" are false positives - data fetching in useEffect is standard practice
- The server runs at http://localhost:3000 by default
- Data is lost when server restarts (by design)
- All code is beginner-friendly with comments
- TypeScript provides type safety throughout

---

**Project Status**: ✅ Complete and Ready to Use

All requirements have been successfully implemented!
