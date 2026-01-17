import { NextRequest, NextResponse } from 'next/server';
import { writeFile, readFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

interface UsageRecord {
  deviceId: string;
  l1: number;
  l2: number;
  l3: number;
  l4: number;
  timestamp: string;
}

// File path for storing data
const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'usage-data.json');

// In-memory storage
let usageData: UsageRecord[] = [];

// Load data from file on startup
async function loadData() {
  try {
    if (existsSync(DATA_FILE)) {
      const fileContent = await readFile(DATA_FILE, 'utf-8');
      usageData = JSON.parse(fileContent);
      console.log(`Loaded ${usageData.length} records from file`);
    }
  } catch (error) {
    console.error('Error loading data from file:', error);
    usageData = [];
  }
}

// Save data to file
async function saveData() {
  try {
    // Ensure data directory exists
    if (!existsSync(DATA_DIR)) {
      await mkdir(DATA_DIR, { recursive: true });
    }
    await writeFile(DATA_FILE, JSON.stringify(usageData, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving data to file:', error);
  }
}

// Load data when module is first imported
loadData();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { deviceId, l1, l2, l3, l4 } = body;

    const record: UsageRecord = {
      deviceId,
      l1: Number(l1) || 0,
      l2: Number(l2) || 0,
      l3: Number(l3) || 0,
      l4: Number(l4) || 0,
      timestamp: new Date().toISOString(),
    };

    usageData.push(record);

    // Keep only last 1000 records to prevent memory issues
    if (usageData.length > 1000) {
      usageData.shift();
    }

    // Save to file
    await saveData();

    console.log(`Received data from ${deviceId}:`, { l1, l2, l3, l4 });

    return NextResponse.json({ success: true, record }, { status: 201 });
  } catch (error) {
    console.error('Error saving usage data:', error);
    return NextResponse.json({ error: 'Failed to save data' }, { status: 500 });
  }
}

export async function GET() {
  try {
    return NextResponse.json(usageData);
  } catch (error) {
    console.error('Error fetching usage data:', error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}
