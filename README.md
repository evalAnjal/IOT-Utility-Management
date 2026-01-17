# IoT Energy Monitor - Next.js 15 App

A real-time energy monitoring and relay control system built with Next.js 15 using the App Router.

## Features

- **Real-time Energy Monitoring**: Track energy usage for 4 loads with live charts
- **Relay Control**: Control 4 relays with toggle switches
- **Auto-refresh**: Dashboard automatically updates (usage: 10s, control: 5s)
- **REST API**: Simple API endpoints for device integration
- **In-memory Storage**: No database required - perfect for learning

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- React 19
- Recharts (for data visualization)
- Bun (package manager & runtime)

## Getting Started

### 1. Install Dependencies

```bash
bun install
```

### 2. Run Development Server

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) to see the home page, then navigate to `/dashboard` to access the main interface.

### 3. Simulate IoT Device (Optional)

In a separate terminal, run the device simulator to send test data:

```bash
node simulate-device.js
```

This will send random energy usage data to the API every 3 seconds.

## API Endpoints

### POST /api/usage

Submit energy usage data from IoT device.

**Request:**
```json
{
  "deviceId": "device-001",
  "l1": 25,
  "l2": 30,
  "l3": 45,
  "l4": 20
}
```

**Response:**
```json
{
  "success": true,
  "record": {
    "deviceId": "device-001",
    "l1": 25,
    "l2": 30,
    "l3": 45,
    "l4": 20,
    "timestamp": "2026-01-15T10:30:00.000Z"
  }
}
```

### GET /api/usage

Retrieve all stored usage records.

**Response:**
```json
[
  {
    "deviceId": "device-001",
    "l1": 25,
    "l2": 30,
    "l3": 45,
    "l4": 20,
    "timestamp": "2026-01-15T10:30:00.000Z"
  }
]
```

### POST /api/control

Update relay control state.

**Request:**
```json
{
  "relay1": true,
  "relay2": false,
  "relay3": true,
  "relay4": false
}
```

**Response:**
```json
{
  "success": true,
  "state": {
    "relay1": true,
    "relay2": false,
    "relay3": true,
    "relay4": false
  }
}
```

### GET /api/control

Get current relay control state.

**Response:**
```json
{
  "relay1": false,
  "relay2": false,
  "relay3": false,
  "relay4": false
}
```

## Project Structure

```
iot/
├── app/
│   ├── api/
│   │   ├── control/
│   │   │   └── route.ts          # Relay control API
│   │   └── usage/
│   │       └── route.ts          # Usage data API
│   ├── dashboard/
│   │   └── page.tsx              # Dashboard UI
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page
├── simulate-device.js            # Device simulator
├── package.json
└── README.md
```

## How It Works

### Backend (API Routes)

- **Usage API** (`/api/usage`): Stores energy usage data in memory. Each POST request appends a record with a server-generated timestamp.
- **Control API** (`/api/control`): Maintains relay states in memory. GET retrieves current state, POST updates it.

### Frontend (Dashboard)

- **Line Chart**: Displays energy usage over time for all 4 loads using Recharts
- **Toggle Switches**: 4 custom-styled switches to control relays
- **Auto-polling**: 
  - Usage data refreshes every 10 seconds
  - Control state refreshes every 5 seconds

### Data Flow

1. IoT device sends POST request to `/api/usage` with energy data
2. Server adds timestamp and stores in memory
3. Dashboard polls `/api/usage` every 10 seconds
4. User toggles relay switch
5. Dashboard sends POST to `/api/control`
6. IoT device polls `/api/control` every 5 seconds to get relay states

## Testing with cURL

### Send usage data:
```bash
curl -X POST http://localhost:3000/api/usage \
  -H "Content-Type: application/json" \
  -d '{"deviceId":"device-001","l1":25,"l2":30,"l3":45,"l4":20}'
```

### Get usage data:
```bash
curl http://localhost:3000/api/usage
```

### Update relay control:
```bash
curl -X POST http://localhost:3000/api/control \
  -H "Content-Type: application/json" \
  -d '{"relay1":true,"relay2":false,"relay3":true,"relay4":false}'
```

### Get relay control state:
```bash
curl http://localhost:3000/api/control
```

## Limitations (By Design)

- **No Authentication**: Anyone can access the API
- **No Database**: Data is stored in memory and lost on server restart
- **No WebSockets**: Uses polling instead of real-time updates
- **No MQTT**: Uses HTTP REST API only
- **Single Device**: Supports one device (can be extended)

## Building for Production

```bash
bun run build
bun start
```

## License

MIT

---

Built with ❤️ using Next.js 15 and the App Router

