#!/usr/bin/env node

/**
 * Test script for IoT device format
 */

const API_URL = 'http://localhost:3000/api/usage';

async function testAPI() {
  console.log('Testing API with IoT device format...\n');
  
  // Test 1: All switches OFF
  console.log('Test 1: All LEDs OFF');
  let response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      deviceId: 'mini-house-01',
      day_l1: 0.000000,
      day_l2: 0.000000,
      day_l3: 0.000000,
      day_l4: 0.000000
    })
  });
  let result = await response.json();
  console.log('Response:', result);
  console.log('');

  // Wait 1 second
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Test 2: LED 1 ON (consuming 50mW for 3 seconds = 0.042mWh)
  console.log('Test 2: LED 1 ON');
  response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      deviceId: 'mini-house-01',
      day_l1: 0.042,
      day_l2: 0.000,
      day_l3: 0.000,
      day_l4: 0.000
    })
  });
  result = await response.json();
  console.log('Response:', result);
  console.log('');

  // Wait 1 second
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Test 3: All LEDs ON
  console.log('Test 3: All LEDs ON');
  response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      deviceId: 'mini-house-01',
      day_l1: 0.042,
      day_l2: 0.063,
      day_l3: 0.084,
      day_l4: 0.051
    })
  });
  result = await response.json();
  console.log('Response:', result);
  console.log('');

  // Get daily usage
  console.log('Getting daily usage data...');
  response = await fetch('http://localhost:3000/api/usage/daily');
  const dailyData = await response.json();
  console.log('Daily data:', JSON.stringify(dailyData, null, 2));
}

testAPI().catch(console.error);
