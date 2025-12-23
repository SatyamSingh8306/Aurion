import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
    const view = searchParams.get('view') || 'day';
    
    // Simulate calendar events
    const events = {
      today: [
        {
          id: '1',
          title: 'Team Standup Meeting',
          start: '2024-01-15T09:00:00Z',
          end: '2024-01-15T09:30:00Z',
          type: 'meeting',
          attendees: ['john@company.com', 'sarah@company.com'],
          location: 'Conference Room A',
          description: 'Daily team sync and progress update'
        },
        {
          id: '2',
          title: 'Project Review',
          start: '2024-01-15T14:00:00Z',
          end: '2024-01-15T15:00:00Z',
          type: 'review',
          attendees: ['manager@company.com', 'team@company.com'],
          location: 'Virtual',
          description: 'Q1 project progress review'
        },
        {
          id: '3',
          title: 'Client Call',
          start: '2024-01-15T16:30:00Z',
          end: '2024-01-15T17:15:00Z',
          type: 'call',
          attendees: ['client@external.com'],
          location: 'Phone',
          description: 'Project requirements discussion'
        }
      ],
      week: [
        {
          id: '4',
          title: 'Strategy Planning',
          start: '2024-01-16T10:00:00Z',
          end: '2024-01-16T12:00:00Z',
          type: 'planning',
          attendees: ['leadership@company.com'],
          location: 'Board Room',
          description: 'Q2 strategic planning session'
        },
        {
          id: '5',
          title: 'Team Building',
          start: '2024-01-17T15:00:00Z',
          end: '2024-01-17T18:00:00Z',
          type: 'event',
          attendees: ['all@company.com'],
          location: 'Off-site',
          description: 'Monthly team building activity'
        }
      ]
    };
    
    // Simulate tasks
    const tasks = [
      {
        id: 't1',
        title: 'Complete project proposal',
        dueDate: '2024-01-15',
        priority: 'high',
        status: 'in-progress',
        assignee: 'john@company.com'
      },
      {
        id: 't2',
        title: 'Review documentation',
        dueDate: '2024-01-16',
        priority: 'medium',
        status: 'pending',
        assignee: 'sarah@company.com'
      },
      {
        id: 't3',
        title: 'Update website content',
        dueDate: '2024-01-17',
        priority: 'low',
        status: 'pending',
        assignee: 'mike@company.com'
      }
    ];
    
    // Return appropriate view
    const responseData = {
      success: true,
      date,
      view,
      events: view === 'day' ? events.today : [...events.today, ...events.week],
      tasks,
      summary: {
        totalEvents: view === 'day' ? events.today.length : events.today.length + events.week.length,
        totalTasks: tasks.length,
        highPriorityTasks: tasks.filter(t => t.priority === 'high').length,
        upcomingMeetings: events.today.filter(e => e.type === 'meeting').length
      },
      timestamp: new Date().toISOString()
    };
    
    return NextResponse.json(responseData);
    
  } catch (error) {
    console.error('Scheduler API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch schedule data',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, event, task } = body;
    
    switch (action) {
      case 'create_event':
        console.log('Creating event:', event);
        return NextResponse.json({
          success: true,
          message: 'Event created successfully',
          event: {
            ...event,
            id: Date.now().toString(),
            createdAt: new Date().toISOString()
          }
        });
        
      case 'update_event':
        console.log('Updating event:', event);
        return NextResponse.json({
          success: true,
          message: 'Event updated successfully',
          event
        });
        
      case 'delete_event':
        console.log('Deleting event:', event?.id);
        return NextResponse.json({
          success: true,
          message: 'Event deleted successfully',
          deletedId: event?.id
        });
        
      case 'create_task':
        console.log('Creating task:', task);
        return NextResponse.json({
          success: true,
          message: 'Task created successfully',
          task: {
            ...task,
            id: Date.now().toString(),
            createdAt: new Date().toISOString()
          }
        });
        
      default:
        return NextResponse.json({
          success: false,
          error: 'Invalid action',
          availableActions: ['create_event', 'update_event', 'delete_event', 'create_task']
        }, { status: 400 });
    }
    
  } catch (error) {
    console.error('Scheduler POST error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to process scheduler request',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
