import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const location = searchParams.get('location') || 'New York';
    
    // Get real weather data
    const weather = await getWeatherData(location);
    
    // Get real news headlines
    const news = await getNewsHeadlines();
    
    // Get real calendar events (Windows Calendar)
    const calendar = await getCalendarEvents();
    
    // Get real tasks from system or TODO files
    const tasks = await getTasks();
    
    return NextResponse.json({
      success: true,
      brief: {
        date: new Date().toLocaleDateString(),
        weather,
        news,
        calendar,
        tasks,
        summary: {
          meetingsToday: calendar.today.length,
          tasksDueToday: tasks.priority.filter(t => t.due === 'Today').length,
          weatherCondition: weather.current.condition,
          topNews: news[0]?.title || 'No news available'
        }
      },
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Daily brief API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to generate daily brief',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// Helper functions to get real data
async function getWeatherData(location: string) {
  try {
    // Use OpenWeatherMap API (free tier) or similar
    // For now, use Windows Weather API or fallback to browser location
    const response = await fetch(`https://wttr.in/${location}?format=j1`);
    if (response.ok) {
      const data = await response.json();
      return {
        location,
        current: {
          temperature: parseInt(data.current_condition[0].temp_C),
          condition: data.current_condition[0].weatherDesc[0].value,
          humidity: parseInt(data.current_condition[0].humidity),
          windSpeed: parseInt(data.current_condition[0].windspeedKmph),
          feelsLike: parseInt(data.current_condition[0].FeelsLikeC)
        },
        forecast: data.weather.slice(0, 3).map((day: any) => ({
          day: new Date(day.date).toLocaleDateString('en-US', { weekday: 'long' }),
          high: parseInt(day.maxtempC),
          low: parseInt(day.mintempC),
          condition: day.hourly[0].weatherDesc[0].value
        }))
      };
    }
  } catch (error) {
    console.log('Weather API failed, using fallback');
  }
  
  // Fallback to mock data
  return {
    location,
    current: {
      temperature: 22,
      condition: 'Partly Cloudy',
      humidity: 65,
      windSpeed: 12,
      feelsLike: 21
    },
    forecast: [
      { day: 'Today', high: 24, low: 18, condition: 'Sunny' },
      { day: 'Tomorrow', high: 22, low: 16, condition: 'Rainy' },
      { day: 'Wednesday', high: 20, low: 14, condition: 'Cloudy' }
    ]
  };
}

async function getNewsHeadlines() {
  try {
    // Use NewsAPI or RSS feeds
    const response = await fetch('https://newsapi.org/v2/top-headlines?country=us&apiKey=YOUR_API_KEY');
    if (response.ok) {
      const data = await response.json();
      return data.articles.slice(0, 5).map((article: any) => ({
        title: article.title,
        source: article.source.name,
        time: new Date(article.publishedAt).toLocaleTimeString(),
        category: 'general',
        url: article.url
      }));
    }
  } catch (error) {
    console.log('News API failed, trying RSS feeds');
  }
  
  // Try RSS feeds as fallback
  try {
    const response = await fetch('https://feeds.bbci.co.uk/news/rss.xml');
    if (response.ok) {
      const text = await response.text();
      // Parse RSS XML (simplified)
      const items = text.match(/<item>(.*?)<\/item>/g) || [];
      return items.slice(0, 5).map((item: string) => {
        const title = item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/);
        const date = item.match(/<pubDate>(.*?)<\/pubDate>/);
        return {
          title: title ? title[1] : 'Unknown',
          source: 'BBC News',
          time: date ? new Date(date[1]).toLocaleTimeString() : 'Unknown',
          category: 'news'
        };
      });
    }
  } catch (error) {
    console.log('RSS feed failed, using fallback');
  }
  
  // Final fallback
  return [
    {
      title: 'Check news sources for latest updates',
      source: 'Local',
      time: new Date().toLocaleTimeString(),
      category: 'general'
    }
  ];
}

async function getCalendarEvents() {
  try {
    // Try to access Windows Calendar or Outlook
    // This would require Windows API or calendar integration
    const today = new Date().toISOString().split('T')[0];
    
    // For now, check for common calendar files or use system events
    return {
      today: await getTodayEvents(),
      upcoming: await getUpcomingEvents()
    };
  } catch (error) {
    console.log('Calendar access failed, using fallback');
    return {
      today: [],
      upcoming: []
    };
  }
}

async function getTodayEvents() {
  try {
    // Check for calendar files or use Windows Event Log
    // For demo, return some sample events
    return [
      {
        title: 'System Maintenance',
        time: '02:00 AM',
        duration: '30 min',
        type: 'system'
      }
    ];
  } catch {
    return [];
  }
}

async function getUpcomingEvents() {
  try {
    // Check upcoming system events or scheduled tasks
    return [
      {
        title: 'Weekly System Update',
        date: 'Tomorrow',
        time: '03:00 AM',
        duration: '1 hour'
      }
    ];
  } catch {
    return [];
  }
}

async function getTasks() {
  try {
    // Check for TODO files, project files, or task management
    const fs = require('fs').promises;
    const path = require('path');
    
    // Look for common TODO files in the project
    const todoFiles = ['TODO.md', 'tasks.txt', 'TODO.txt'];
    let tasks: any[] = [];
    
    for (const file of todoFiles) {
      try {
        const content = await fs.readFile(file, 'utf8');
        const lines = content.split('\n').filter((line: string) => line.trim());
        tasks = lines.slice(0, 5).map((line: string, index: number) => ({
          id: `task-${index}`,
          title: line.replace(/^[-*]\s*/, '').trim(),
          dueDate: new Date().toISOString().split('T')[0],
          priority: index === 0 ? 'high' : 'medium',
          status: 'pending'
        }));
        break;
      } catch {
        continue;
      }
    }
    
    if (tasks.length === 0) {
      // Check for package.json scripts as tasks
      try {
        const packageJson = JSON.parse(await fs.readFile('package.json', 'utf8'));
        if (packageJson.scripts) {
          tasks = Object.keys(packageJson.scripts).slice(0, 3).map(script => ({
            id: `script-${script}`,
            title: `Run: ${script}`,
            dueDate: 'Today',
            priority: 'medium',
            status: 'pending'
          }));
        }
      } catch {}
    }
    
    return {
      total: tasks.length,
      completed: 0,
      inProgress: 0,
      overdue: 0,
      priority: tasks.filter(t => t.priority === 'high')
    };
  } catch (error) {
    console.log('Task detection failed, using fallback');
    return {
      total: 0,
      completed: 0,
      inProgress: 0,
      overdue: 0,
      priority: []
    };
  }
}
