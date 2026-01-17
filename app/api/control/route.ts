import { NextRequest, NextResponse } from 'next/server';

// In-memory store for relay control state
interface ControlState {
  relay1: boolean;
  relay2: boolean;
  relay3: boolean;
  relay4: boolean;
}

const controlState: ControlState = {
  relay1: false,
  relay2: false,
  relay3: false,
  relay4: false,
};

// POST /api/control - Update relay control state
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { relay1, relay2, relay3, relay4 } = body;

    // Update control state with provided values
    if (relay1 !== undefined) controlState.relay1 = Boolean(relay1);
    if (relay2 !== undefined) controlState.relay2 = Boolean(relay2);
    if (relay3 !== undefined) controlState.relay3 = Boolean(relay3);
    if (relay4 !== undefined) controlState.relay4 = Boolean(relay4);

    return NextResponse.json({ success: true, state: controlState }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}

// GET /api/control - Retrieve current control state
export async function GET() {
  return NextResponse.json(controlState, { status: 200 });
}
