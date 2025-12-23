import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { tools = ['vscode', 'terminal'] } = body;
    
    const results: any = {};
    
    // Launch requested development tools
    for (const tool of tools) {
      try {
        switch (tool) {
          case 'vscode':
            await execAsync('code .');
            results.vscode = 'launched';
            break;
            
          case 'terminal':
            await execAsync('start cmd');
            results.terminal = 'opened';
            break;
            
          case 'git':
            await execAsync('start cmd /k git status');
            results.git = 'ready';
            break;
            
          case 'powershell':
            await execAsync('start powershell');
            results.powershell = 'opened';
            break;
            
          case 'explorer':
            await execAsync('explorer .');
            results.explorer = 'opened';
            break;
            
          case 'browser':
            await execAsync('start chrome');
            results.browser = 'launched';
            break;
            
          case 'npm':
            await execAsync('start cmd /k npm start');
            results.npm = 'running';
            break;
            
          default:
            results[tool] = 'unknown tool';
        }
      } catch (error) {
        console.error(`Failed to launch ${tool}:`, error);
        results[tool] = 'failed';
      }
    }
    
    return NextResponse.json({
      success: true,
      message: 'Dev tools launched successfully',
      tools: results,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Error launching dev tools:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to launch dev tools',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Check which development tools are available
    const availableTools: any = {};
    
    try {
      await execAsync('code --version');
      availableTools.vscode = true;
    } catch {
      availableTools.vscode = false;
    }
    
    try {
      await execAsync('git --version');
      availableTools.git = true;
    } catch {
      availableTools.git = false;
    }
    
    try {
      await execAsync('npm --version');
      availableTools.npm = true;
    } catch {
      availableTools.npm = false;
    }
    
    availableTools.terminal = true; // Windows cmd is always available
    availableTools.powershell = true; // PowerShell is always available
    availableTools.explorer = true; // Windows Explorer is always available
    
    return NextResponse.json({
      message: 'Dev tools API - use POST to launch tools',
      availableTools: Object.keys(availableTools).filter(key => availableTools[key]),
      allTools: ['vscode', 'terminal', 'git', 'powershell', 'explorer', 'browser', 'npm']
    });
    
  } catch (error) {
    return NextResponse.json({
      message: 'Dev tools API - use POST to launch tools',
      availableTools: ['terminal', 'powershell', 'explorer'],
      allTools: ['vscode', 'terminal', 'git', 'powershell', 'explorer', 'browser', 'npm']
    });
  }
}
