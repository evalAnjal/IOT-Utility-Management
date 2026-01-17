'use client';

import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface UsageRecord {
  deviceId: string;
  l1: number;
  l2: number;
  l3: number;
  l4: number;
  timestamp: string;
}

interface ControlState {
  relay1: boolean;
  relay2: boolean;
  relay3: boolean;
  relay4: boolean;
}

export default function Dashboard() {
  const [usageData, setUsageData] = useState<UsageRecord[]>([]);
  const [controlState, setControlState] = useState<ControlState>({
    relay1: false,
    relay2: false,
    relay3: false,
    relay4: false,
  });

  const fetchUsageData = async () => {
    try {
      const response = await fetch('/api/usage');
      if (response.ok) {
        const data = await response.json();
        setUsageData(data);
      }
    } catch (error) {
      console.error('Error fetching usage data:', error);
    }
  };

  const fetchControlState = async () => {
    try {
      const response = await fetch('/api/control');
      if (response.ok) {
        const data = await response.json();
        setControlState(data);
      }
    } catch (error) {
      console.error('Error fetching control state:', error);
    }
  };

  const updateControlState = async (relay: keyof ControlState, value: boolean) => {
    try {
      const newState = { ...controlState, [relay]: value };
      const response = await fetch('/api/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newState),
      });
      if (response.ok) {
        setControlState(newState);
      }
    } catch (error) {
      console.error('Error updating control state:', error);
    }
  };

  useEffect(() => {
    (async () => {
      await fetchUsageData();
    })();
    const interval = setInterval(() => void fetchUsageData(), 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    (async () => {
      await fetchControlState();
    })();
    const interval = setInterval(() => void fetchControlState(), 5000);
    return () => clearInterval(interval);
  }, []);

  const aggregateByMinute = () => {
    const minuteData: Record<string, { l1: number; l2: number; l3: number; l4: number }> = {};
    
    usageData.forEach((record) => {
      const date = new Date(record.timestamp);
      const minuteKey = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
      
      if (!minuteData[minuteKey]) {
        minuteData[minuteKey] = { l1: 0, l2: 0, l3: 0, l4: 0 };
      }
      
      // Keep values in kWh as sent by ESP32
      minuteData[minuteKey].l1 += record.l1;
      minuteData[minuteKey].l2 += record.l2;
      minuteData[minuteKey].l3 += record.l3;
      minuteData[minuteKey].l4 += record.l4;
    });
    
    const allData = Object.entries(minuteData).map(([time, data]) => ({
      time,
      'Load 1': parseFloat(data.l1.toFixed(6)),
      'Load 2': parseFloat(data.l2.toFixed(6)),
      'Load 3': parseFloat(data.l3.toFixed(6)),
      'Load 4': parseFloat(data.l4.toFixed(6)),
    }));
    
    // Return only the last 10 minutes
    return allData.slice(-10);
  };

  const chartData = aggregateByMinute();

  // Calculate statistics
  const calculateStats = () => {
    if (usageData.length === 0) return null;

    // Group by day
    const dailyData: Record<string, number> = {};
    usageData.forEach((record) => {
      const date = new Date(record.timestamp);
      const dayKey = date.toLocaleDateString();
      const total = record.l1 + record.l2 + record.l3 + record.l4;
      dailyData[dayKey] = (dailyData[dayKey] || 0) + total;
    });

    // Find highest day
    let highestDay = '';
    let highestUsage = 0;
    Object.entries(dailyData).forEach(([day, usage]) => {
      if (usage > highestUsage) {
        highestUsage = usage;
        highestDay = day;
      }
    });

    // Calculate today's usage
    const today = new Date().toLocaleDateString();
    const todayUsage = dailyData[today] || 0;

    // Calculate total usage
    const totalUsage = usageData.reduce((sum, record) => 
      sum + record.l1 + record.l2 + record.l3 + record.l4, 0
    );

    return { highestDay, highestUsage, todayUsage, totalUsage };
  };

  const stats = calculateStats();

  const savingTips = [
    '💡 Turn off lights when leaving a room',
    '🌡️ Set your thermostat 1-2 degrees lower in winter',
    '🔌 Unplug devices when not in use to avoid phantom power',
    '🌞 Use natural light during the day',
    '❄️ Keep your refrigerator at 37°F and freezer at 0°F',
    '💻 Enable power-saving mode on your devices',
    '🚿 Take shorter showers to reduce water heating costs',
    '🧺 Wash clothes in cold water when possible',
  ];

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ fontSize: '32px', marginBottom: '30px', color: '#333' }}>
        IoT Energy Dashboard
      </h1>

      <div style={{ marginBottom: '40px', backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '8px' }}>
        <h2 style={{ fontSize: '24px', marginBottom: '20px', color: '#555' }}>
          Energy Usage Per Minute
        </h2>
        <p style={{ fontSize: '14px', color: '#777', marginBottom: '15px' }}>
          Showing energy consumption grouped by minute
        </p>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" label={{ value: 'Time', position: 'insideBottom', offset: -5 }} />
              <YAxis 
                label={{ value: 'Energy (kWh)', angle: -90, position: 'insideLeft' }} 
                domain={[0, 0.05]}
                tickFormatter={(value) => value.toFixed(3)}
              />
              <Tooltip 
                formatter={(value: number | undefined) => value ? `${value.toFixed(6)} kWh` : '0 kWh'}
                contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #ccc' }}
              />
              <Legend />
              <Bar dataKey="Load 1" fill="#8884d8" stackId="a" />
              <Bar dataKey="Load 2" fill="#82ca9d" stackId="a" />
              <Bar dataKey="Load 3" fill="#ffc658" stackId="a" />
              <Bar dataKey="Load 4" fill="#ff7300" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p style={{ color: '#999', fontStyle: 'italic' }}>
            No usage data available yet. Waiting for data from ESP32...
          </p>
        )}
      </div>

      {stats && (
        <div style={{ marginBottom: '40px', backgroundColor: '#fff3cd', padding: '20px', borderRadius: '8px', border: '2px solid #ffc107' }}>
          <h2 style={{ fontSize: '24px', marginBottom: '15px', color: '#856404' }}>
            📊 Energy Insights
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px', marginBottom: '15px' }}>
            <div style={{ backgroundColor: 'white', padding: '15px', borderRadius: '6px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Highest Usage Day</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#d32f2f' }}>{stats.highestDay}</div>
              <div style={{ fontSize: '16px', color: '#666' }}>{stats.highestUsage.toFixed(6)} kWh</div>
            </div>
            <div style={{ backgroundColor: 'white', padding: '15px', borderRadius: '6px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Today&apos;s Usage</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1976d2' }}>{stats.todayUsage.toFixed(6)} kWh</div>
            </div>
            <div style={{ backgroundColor: 'white', padding: '15px', borderRadius: '6px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Total Usage</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#388e3c' }}>{stats.totalUsage.toFixed(6)} kWh</div>
            </div>
          </div>
          {stats.todayUsage > stats.highestUsage * 0.8 && (
            <div style={{ backgroundColor: '#ffebee', padding: '12px', borderRadius: '6px', color: '#c62828', fontSize: '14px' }}>
              ⚠️ Your energy usage today is approaching your highest recorded day. Consider reducing usage!
            </div>
          )}
        </div>
      )}

      <div style={{ marginBottom: '40px', backgroundColor: '#e8f5e9', padding: '20px', borderRadius: '8px', border: '2px solid #4caf50' }}>
        <h2 style={{ fontSize: '24px', marginBottom: '15px', color: '#2e7d32' }}>
          🌱 Energy Saving Tips
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '12px' }}>
          {savingTips.map((tip, index) => (
            <div key={index} style={{ backgroundColor: 'white', padding: '12px', borderRadius: '6px', fontSize: '14px', color: '#1b5e20', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              {tip}
            </div>
          ))}
        </div>
      </div>

      <div style={{ backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '8px' }}>
        <h2 style={{ fontSize: '24px', marginBottom: '20px', color: '#555' }}>Relay Controls</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          {(['relay1', 'relay2', 'relay3', 'relay4'] as const).map((relay, index) => (
            <div key={relay} style={{ padding: '20px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', fontSize: '16px', fontWeight: '500' }}>
                <span>Relay {index + 1}</span>
                <div style={{ position: 'relative' }}>
                  <input type="checkbox" checked={controlState[relay]} onChange={(e) => updateControlState(relay, e.target.checked)} style={{ display: 'none' }} />
                  <div onClick={() => updateControlState(relay, !controlState[relay])} style={{ width: '50px', height: '28px', backgroundColor: controlState[relay] ? '#4CAF50' : '#ccc', borderRadius: '14px', position: 'relative', transition: 'background-color 0.3s', cursor: 'pointer' }}>
                    <div style={{ width: '22px', height: '22px', backgroundColor: 'white', borderRadius: '50%', position: 'absolute', top: '3px', left: controlState[relay] ? '25px' : '3px', transition: 'left 0.3s', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} />
                  </div>
                </div>
              </label>
              <div style={{ marginTop: '10px', fontSize: '14px', color: '#777' }}>
                Status: <strong style={{ color: controlState[relay] ? '#4CAF50' : '#999' }}>{controlState[relay] ? 'ON' : 'OFF'}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: '30px', padding: '15px', backgroundColor: '#e3f2fd', borderRadius: '8px' }}>
        <p style={{ margin: 0, fontSize: '14px', color: '#1565c0' }}>
          📊 Dashboard updates automatically every 10 seconds
        </p>
      </div>
    </div>
  );
}
