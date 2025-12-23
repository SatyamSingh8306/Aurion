import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action') || 'status';
    
    // Simulate smart home devices and their status
    const devices = {
      lights: {
        living_room: { on: true, brightness: 80, color: '#ffffff' },
        bedroom: { on: false, brightness: 0, color: '#ffffff' },
        kitchen: { on: true, brightness: 60, color: '#ffffff' }
      },
      climate: {
        ac: { on: true, temperature: 22, mode: 'cool' },
        heater: { on: false, temperature: 20, mode: 'off' }
      },
      security: {
        front_door: { locked: true, last_activity: '2024-01-15T10:30:00Z' },
        back_door: { locked: true, last_activity: '2024-01-15T08:15:00Z' },
        cameras: { recording: true, motion_detected: false }
      }
    };
    
    // Handle different actions
    switch (action) {
      case 'status':
        return NextResponse.json({
          success: true,
          status: 'online',
          devices,
          timestamp: new Date().toISOString()
        });
        
      case 'toggle':
        const device = searchParams.get('device');
        const location = searchParams.get('location');
        
        if (device && location) {
          // Simulate toggling a device
          const deviceGroup = devices[device as keyof typeof devices];
          if (deviceGroup && location in deviceGroup) {
            const deviceState = deviceGroup[location as keyof typeof deviceGroup];
            if (deviceState && typeof deviceState === 'object' && 'on' in deviceState) {
              (deviceState as any).on = !(deviceState as any).on;
            }
          }
          
          return NextResponse.json({
            success: true,
            message: `${device} in ${location} toggled`,
            devices,
            timestamp: new Date().toISOString()
          });
        }
        
      default:
        return NextResponse.json({
          success: true,
          message: 'Smart home system online',
          devices,
          availableActions: ['status', 'toggle'],
          timestamp: new Date().toISOString()
        });
    }
    
  } catch (error) {
    console.error('Smart home API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Smart home system unavailable',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { device, location, action, value } = body;
    
    // Simulate smart home control
    console.log(`Smart home command: ${action} ${device} in ${location}`, value);
    
    return NextResponse.json({
      success: true,
      message: `Command executed: ${action} ${device} in ${location}`,
      result: {
        device,
        location,
        action,
        previousValue: 'off',
        newValue: value || 'on',
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Smart home POST error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to execute smart home command',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
