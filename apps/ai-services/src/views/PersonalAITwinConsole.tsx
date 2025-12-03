import React, { useState, useCallback, useEffect, useRef } from 'react';

// --- Mock/Placeholder Components and Types (Assuming they exist elsewhere in the project) ---

// Mock type for the AI Twin State
interface AITwinState {
  status: 'online' | 'offline' | 'training' | 'error';
  memoryUsage: number; // percentage
  lastActivity: string;
  personalityProfile: string;
}

// Mock component for displaying status indicators
const StatusIndicator: React.FC<{ status: AITwinState['status'] }> = ({ status }) => {
  const colorMap = {
    online: 'bg-green-500',
    offline: 'bg-red-500',
    training: 'bg-yellow-500',
    error: 'bg-red-700',
  };
  return (
    <span className={`inline-block w-3 h-3 rounded-full mr-2 ${colorMap[status]}`}></span>
  );
};

// Mock component for displaying system metrics
const MetricDisplay: React.FC<{ label: string; value: string | number }> = ({ label, value }) => (
  <div className="text-sm p-2 border-b border-gray-700">
    <span className="text-gray-400 mr-2">{label}:</span>
    <span className="font-mono text-white">{value}</span>
  </div>
);

// Mock function for sending commands to the AI Twin
const sendAITwinCommand = async (command: string): Promise<{ response: string; success: boolean }> => {
  console.log(`Sending command: ${command}`);
  await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 500)); // Simulate network latency

  if (command.toLowerCase().includes('error')) {
    return { response: `Command failed: Invalid instruction received.`, success: false };
  }
  if (command.toLowerCase().includes('recall')) {
    return { response: `Memory segment 4A retrieved: User prefers dark mode and coffee at 8 AM.`, success: true };
  }
  return { response: `Command '${command}' executed successfully. Awaiting next instruction.`, success: true };
};

// --- Main Component ---

const PersonalAITwinConsole: React.FC = () => {
  const [twinState, setTwinState] = useState<AITwinState>({
    status: 'online',
    memoryUsage: 45,
    lastActivity: new Date().toLocaleTimeString(),
    personalityProfile: 'Empathetic, Analytical, Creative',
  });
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<Array<{ type: 'user' | 'ai'; content: string }>>([
    { type: 'ai', content: 'Welcome to the Personal AI Twin Console. Status: Online. Type "help" for available commands.' },
  ]);
  const consoleRef = useRef<HTMLDivElement>(null);

  // Simulate periodic state updates
  useEffect(() => {
    const interval = setInterval(() => {
      setTwinState(prev => ({
        ...prev,
        memoryUsage: Math.min(99, Math.max(30, prev.memoryUsage + (Math.random() > 0.5 ? 1 : -1))),
        lastActivity: new Date().toLocaleTimeString(),
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Scroll to bottom effect
  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [history]);

  const handleCommandSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const command = input.trim();
    if (!command) return;

    // 1. Add user input to history
    setHistory(prev => [...prev, { type: 'user', content: command }]);
    setInput('');

    // 2. Process command (mock execution)
    if (command.toLowerCase() === 'help') {
      setHistory(prev => [
        ...prev,
        {
          type: 'ai',
          content: 'Available Commands: help, status, recall [memory_key], train [profile_update], clear',
        },
      ]);
      return;
    }

    if (command.toLowerCase() === 'status') {
        setHistory(prev => [
            ...prev,
            { type: 'ai', content: `Current Status: ${twinState.status.toUpperCase()}` },
            { type: 'ai', content: `Memory Load: ${twinState.memoryUsage}%` },
            { type: 'ai', content: `Profile: ${twinState.personalityProfile}` },
        ]);
        return;
    }

    if (command.toLowerCase().startsWith('train')) {
        setTwinState(prev => ({ ...prev, status: 'training' }));
        setHistory(prev => [...prev, { type: 'ai', content: 'Initiating focused training sequence...' }]);
        await new Promise(resolve => setTimeout(resolve, 1500));
        setTwinState(prev => ({ ...prev, status: 'online', personalityProfile: 'Adaptable, Focused' }));
        setHistory(prev => [...prev, { type: 'ai', content: 'Training complete. Profile updated.' }]);
        return;
    }

    if (command.toLowerCase() === 'clear') {
        setHistory([{ type: 'ai', content: 'Console history cleared.' }]);
        return;
    }

    // 3. Send to mock backend
    setHistory(prev => [...prev, { type: 'ai', content: 'Processing...' }]);
    try {
      const result = await sendAITwinCommand(command);
      setHistory(prev => {
        const lastEntryIndex = prev.length - 1;
        const newHistory = [...prev];
        newHistory[lastEntryIndex] = {
          type: 'ai',
          content: result.response,
        };
        return newHistory;
      });
    } catch (error) {
      setHistory(prev => [
        ...prev,
        { type: 'ai', content: `System Error: Could not connect to core twin process. (${error instanceof Error ? error.message : 'Unknown'})` },
      ]);
    }
  }, [input, twinState.status]);

  const renderHistoryLine = (entry: { type: 'user' | 'ai'; content: string }, index: number) => {
    if (entry.type === 'user') {
      return (
        <div key={index} className="flex items-start py-0.5">
          <span className="text-green-400 font-bold mr-2">&gt; User:</span>
          <span className="text-white whitespace-pre-wrap">{entry.content}</span>
        </div>
      );
    }
    // AI Response
    return (
      <div key={index} className="flex items-start py-0.5">
        <span className="text-blue-400 font-bold mr-2">&lt; AI:</span>
        <span className="text-gray-200 whitespace-pre-wrap">{entry.content}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 font-sans">
      <header className="mb-6 border-b border-gray-700 pb-3 flex justify-between items-center">
        <h1 className="text-3xl font-extrabold text-indigo-400">Personal AI Twin Console</h1>
        <div className="flex items-center space-x-4">
          <div className="flex items-center text-sm">
            <StatusIndicator status={twinState.status} />
            <span className={`font-semibold ${twinState.status === 'online' ? 'text-green-400' : 'text-yellow-400'}`}>
              {twinState.status.toUpperCase()}
            </span>
          </div>
          <button
            onClick={() => setTwinState(prev => ({ ...prev, status: 'offline' }))}
            className="px-3 py-1 text-xs bg-red-600 hover:bg-red-700 rounded transition duration-150 disabled:opacity-50"
            disabled={twinState.status === 'offline'}
          >
            Shutdown
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-120px)]">
        
        {/* Left Panel: Console Output */}
        <div className="lg:col-span-3 flex flex-col bg-gray-800 rounded-lg shadow-xl border border-gray-700">
          <div className="p-3 bg-gray-700 rounded-t-lg font-mono text-sm text-gray-300 border-b border-gray-600">
            Twin Interaction Log
          </div>
          
          {/* Console History Area */}
          <div
            ref={consoleRef}
            className="flex-grow p-3 overflow-y-auto font-mono text-sm custom-scrollbar"
            style={{ scrollbarWidth: 'thin', scrollbarColor: '#4b5563 #1f2937' }}
          >
            {history.map(renderHistoryLine)}
          </div>

          {/* Input Form */}
          <form onSubmit={handleCommandSubmit} className="p-3 border-t border-gray-700 bg-gray-800">
            <div className="flex">
              <span className="text-green-400 font-bold mr-2 pt-1 text-sm">&gt;</span>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter command (e.g., status, help)..."
                className="flex-grow bg-gray-900 border border-gray-600 text-white p-2 rounded-l focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                autoFocus
                disabled={twinState.status === 'training'}
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-r transition duration-150 disabled:bg-indigo-800 disabled:opacity-50 text-sm"
                disabled={!input.trim() || twinState.status === 'training'}
              >
                Execute
              </button>
            </div>
          </form>
        </div>

        {/* Right Panel: System Metrics & Configuration */}
        <div className="lg:col-span-1 flex flex-col space-y-4">
          
          {/* Twin Status Card */}
          <div className="bg-gray-800 p-4 rounded-lg shadow-xl border border-gray-700">
            <h2 className="text-xl font-semibold mb-3 text-indigo-300 border-b border-gray-700 pb-2">Twin Core Metrics</h2>
            
            <MetricDisplay label="Status" value={twinState.status.toUpperCase()} />
            <MetricDisplay label="Memory Load" value={`${twinState.memoryUsage.toFixed(1)}%`} />
            <MetricDisplay label="Last Ping" value={twinState.lastActivity} />
            <MetricDisplay label="Profile" value={twinState.personalityProfile} />
            
            <div className="mt-4 pt-3 border-t border-gray-700">
                <p className="text-xs text-gray-400">
                    Twin ID: AITWIN-001-PROD
                </p>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="bg-gray-800 p-4 rounded-lg shadow-xl border border-gray-700 flex-grow">
            <h2 className="text-xl font-semibold mb-3 text-indigo-300 border-b border-gray-700 pb-2">Quick Actions</h2>
            <div className="space-y-2">
                <button
                    onClick={() => handleCommandSubmit({ preventDefault: () => {}, ...{ target: { value: 'train new focus' } } } as React.FormEvent)}
                    className="w-full text-left p-2 bg-yellow-600 hover:bg-yellow-700 rounded text-sm transition"
                    disabled={twinState.status === 'training'}
                >
                    {twinState.status === 'training' ? 'Training...' : 'Initiate Focused Training'}
                </button>
                <button
                    onClick={() => handleCommandSubmit({ preventDefault: () => {}, ...{ target: { value: 'recall core_directive' } } } as React.FormEvent)}
                    className="w-full text-left p-2 bg-blue-600 hover:bg-blue-700 rounded text-sm transition"
                >
                    Recall Core Directive
                </button>
                <button
                    onClick={() => handleCommandSubmit({ preventDefault: () => {}, ...{ target: { value: 'clear' } } } as React.FormEvent)}
                    className="w-full text-left p-2 bg-gray-600 hover:bg-gray-500 rounded text-sm transition"
                >
                    Clear Console View
                </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PersonalAITwinConsole;