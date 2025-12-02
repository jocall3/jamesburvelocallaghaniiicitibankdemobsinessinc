import React, { useState, useEffect, useRef, useCallback } from 'react';
import styled from 'styled-components';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { prism } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

// --- Mock AI and Data Services ---
// In a real application, these would be actual API calls or service integrations.

interface ExocortexQueryResponse {
  query: string;
  results: Array<{
    type: 'financial' | 'document' | 'knowledge' | 'error';
    source: string;
    content: string;
    metadata?: Record<string, any>;
    visualization?: {
      type: 'bar' | 'line' | 'pie' | 'table' | 'code';
      data: any;
      options?: any;
    };
  }>;
  synthesizedAnswer: string;
}

const mockExocortexQuery = async (query: string): Promise<ExocortexQueryResponse> => {
  console.log(`Mock Exocortex Query: ${query}`);
  await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 500)); // Simulate network latency

  if (query.toLowerCase().includes('help')) {
    return {
      query,
      results: [],
      synthesizedAnswer: "Welcome to the Exocortex Data Stream. You can ask questions about your financial data, linked documents, or personal knowledge base. Try asking 'What were my top expenses last month?' or 'Summarize the key points of the 'Project Phoenix' document.'",
    };
  }

  if (query.toLowerCase().includes('financial') || query.toLowerCase().includes('expenses') || query.toLowerCase().includes('income')) {
    return {
      query,
      results: [
        {
          type: 'financial',
          source: 'Mock Financial Ledger',
          content: 'Transaction data related to user finances.',
          metadata: { period: 'Last Month' },
          visualization: {
            type: 'bar',
            data: {
              labels: ['Groceries', 'Rent', 'Utilities', 'Entertainment', 'Transport'],
              datasets: [{
                label: 'Expenses ($)',
                data: [450, 1200, 150, 200, 100],
                backgroundColor: 'rgba(75, 192, 192, 0.6)',
              }],
            },
            options: {
              responsive: true,
              plugins: {
                title: {
                  display: true,
                  text: 'Monthly Expenses Breakdown',
                },
              },
            },
          },
        },
      ],
      synthesizedAnswer: "Based on your financial data from last month, your largest expense category was Rent ($1200), followed by Groceries ($450).",
    };
  }

  if (query.toLowerCase().includes('document') || query.toLowerCase().includes('project phoenix')) {
    return {
      query,
      results: [
        {
          type: 'document',
          source: 'Project Phoenix Proposal.docx',
          content: 'This document outlines the strategic objectives, technical specifications, and resource allocation for Project Phoenix. Key milestones include Q1 development completion, Q2 beta testing, and Q3 public launch. The primary goal is to revolutionize the user experience through advanced AI integration.',
          metadata: { author: 'AI Team', date: '2023-10-26' },
          visualization: {
            type: 'table',
            data: {
              headers: ['Milestone', 'Timeline', 'Status'],
              rows: [
                ['Development Completion', 'Q1 2024', 'In Progress'],
                ['Beta Testing', 'Q2 2024', 'Not Started'],
                ['Public Launch', 'Q3 2024', 'Not Started'],
              ],
            },
          },
        },
        {
          type: 'knowledge',
          source: 'Internal Knowledge Base',
          content: 'Project Phoenix leverages a novel neural network architecture for predictive analytics, inspired by biological neural pathways. This approach aims for higher accuracy and lower computational overhead compared to traditional models.',
          metadata: { tags: ['AI', 'Neural Networks', 'Phoenix'] },
        },
      ],
      synthesizedAnswer: "Project Phoenix aims to enhance user experience with AI. Key milestones are set for Q1, Q2, and Q3 of 2024. The project utilizes a new neural network architecture for predictive analytics.",
    };
  }

  if (query.toLowerCase().includes('code') || query.toLowerCase().includes('example')) {
    return {
      query,
      results: [
        {
          type: 'knowledge',
          source: 'Code Snippets Library',
          content: `
function greet(name: string): string {
  return \`Hello, \${name}!\`;
}

console.log(greet('World'));
          `,
          metadata: { language: 'typescript', description: 'A simple greeting function.' },
          visualization: {
            type: 'code',
            data: `
function greet(name: string): string {
  return \`Hello, \${name}!\`;
}

console.log(greet('World'));
            `,
            options: { language: 'typescript', showLineNumbers: true },
          },
        },
      ],
      synthesizedAnswer: "Here's a TypeScript code example for a simple greeting function.",
    };
  }

  return {
    query,
    results: [
      {
        type: 'error',
        source: 'Exocortex Engine',
        content: 'Could not find specific information for your query. Please try rephrasing or asking a more general question.',
      },
    ],
    synthesizedAnswer: "I couldn't find specific details matching your request. Can you please provide more context or rephrase your query?",
  };
};

// --- Styled Components ---

const ExocortexContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  background-color: #1e1e1e;
  color: #d4d4d4;
  font-family: 'Consolas', 'Monaco', 'Andale Mono', 'Ubuntu Mono', monospace;
  font-size: 14px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
`;

const TerminalWrapper = styled.div`
  flex-grow: 1;
  padding: 16px;
  overflow-y: auto;
  position: relative;

  .xterm-container {
    height: 100%;
    width: 100%;
  }

  .xterm-viewport {
    border-radius: 4px;
  }
`;

const InputArea = styled.div`
  display: flex;
  align-items: center;
  padding: 16px;
  border-top: 1px solid #333;
  background-color: #252526;
`;

const Prompt = styled.span`
  color: #00ff00;
  margin-right: 8px;
  white-space: nowrap;
`;

const InputField = styled.input`
  flex-grow: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #d4d4d4;
  font-family: inherit;
  font-size: inherit;
  caret-color: #00ff00;
`;

const OutputLine = styled(motion.div)`
  margin-bottom: 12px;
  padding: 8px;
  border-radius: 4px;
  background-color: #2d2d2d;
  border-left: 4px solid ${({ type }) => {
    switch (type) {
      case 'financial': return '#4CAF50'; // Green
      case 'document': return '#2196F3'; // Blue
      case 'knowledge': return '#FFC107'; // Amber
      case 'synthesized': return '#9C27B0'; // Purple
      case 'error': return '#F44336'; // Red
      default: return '#555';
    }
  }};
  word-wrap: break-word;
  white-space: pre-wrap;
`;

const ResultContent = styled.div`
  margin-top: 8px;
  font-size: 0.95em;
  line-height: 1.6;
`;

const Metadata = styled.div`
  font-size: 0.85em;
  color: #888;
  margin-top: 6px;
  font-style: italic;
`;

const VisualizationContainer = styled.div`
  margin-top: 12px;
  padding: 10px;
  background-color: #333;
  border-radius: 4px;
  overflow: hidden;
`;

// --- Visualization Components ---
// These would typically be more robust charting libraries.

const BarChart = ({ data, options }: any) => {
  // Placeholder for a real bar chart implementation (e.g., Chart.js, Recharts)
  return (
    <div style={{ padding: '10px', backgroundColor: '#444', borderRadius: '4px', textAlign: 'center' }}>
      <p>Bar Chart Placeholder</p>
      <pre>{JSON.stringify(data, null, 2)}</pre>
      {options?.plugins?.title?.text && <p><i>{options.plugins.title.text}</i></p>}
    </div>
  );
};

const LineChart = ({ data, options }: any) => {
  // Placeholder for a real line chart implementation
  return (
    <div style={{ padding: '10px', backgroundColor: '#444', borderRadius: '4px', textAlign: 'center' }}>
      <p>Line Chart Placeholder</p>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
};

const PieChart = ({ data, options }: any) => {
  // Placeholder for a real pie chart implementation
  return (
    <div style={{ padding: '10px', backgroundColor: '#444', borderRadius: '4px', textAlign: 'center' }}>
      <p>Pie Chart Placeholder</p>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
};

const DataTable = ({ data }: any) => {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9em' }}>
      <thead>
        <tr>
          {data.headers.map((header: string, index: number) => (
            <th key={index} style={{ border: '1px solid #555', padding: '8px', textAlign: 'left', backgroundColor: '#3a3a3a' }}>{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.rows.map((row: any[], rowIndex: number) => (
          <tr key={rowIndex}>
            {row.map((cell: any, cellIndex: number) => (
              <td key={cellIndex} style={{ border: '1px solid #555', padding: '8px' }}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

const CodeDisplay = ({ code, language = 'plaintext', showLineNumbers = false }: { code: string; language?: string; showLineNumbers?: boolean }) => {
  return (
    <SyntaxHighlighter language={language} style={prism} showLineNumbers={showLineNumbers}>
      {code}
    </SyntaxHighlighter>
  );
};

const renderVisualization = (viz: ExocortexQueryResponse['results'][0]['visualization']) => {
  if (!viz) return null;
  switch (viz.type) {
    case 'bar':
      return <BarChart data={viz.data} options={viz.options} />;
    case 'line':
      return <LineChart data={viz.data} options={viz.options} />;
    case 'pie':
      return <PieChart data={viz.data} options={viz.options} />;
    case 'table':
      return <DataTable data={viz.data} />;
    case 'code':
      return <CodeDisplay code={viz.data} language={viz.options?.language} showLineNumbers={viz.options?.showLineNumbers} />;
    default:
      return <p>Unsupported visualization type: {viz.type}</p>;
  }
};

// --- Main Component ---

interface ExocortexDataStreamProps {
  initialPrompt?: string;
}

const ExocortexDataStream: React.FC<ExocortexDataStreamProps> = ({ initialPrompt = '' }) => {
  const [input, setInput] = useState<string>(initialPrompt);
  const [output, setOutput] = useState<ExocortexQueryResponse['results']>([]);
  const [synthesizedAnswer, setSynthesizedAnswer] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [history, setHistory] = useState<ExocortexQueryResponse[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermInstance = useRef<Terminal | null>(null);

  const addOutputLine = useCallback((line: ExocortexQueryResponse['results'][0]) => {
    setOutput(prev => [...prev, line]);
  }, []);

  const processQuery = useCallback(async (query: string) => {
    if (!query.trim()) return;

    setIsLoading(true);
    setInput(''); // Clear input immediately
    setHistoryIndex(-1); // Reset history index on new query

    // Add user query to history
    const currentQueryResponse: ExocortexQueryResponse = { query, results: [], synthesizedAnswer: '' };
    setHistory(prev => [...prev, currentQueryResponse]);

    // Add user input to terminal
    if (xtermInstance.current) {
      xtermInstance.current.write(`\r\n> ${query}\r\n`);
    }

    try {
      const response = await mockExocortexQuery(query);
      setSynthesizedAnswer(response.synthesizedAnswer);
      setOutput(response.results);

      // Update history with actual response
      const updatedHistory = [...history];
      updatedHistory[updatedHistory.length - 1] = response;
      setHistory(updatedHistory);

      // Add results to terminal
      if (xtermInstance.current) {
        response.results.forEach(result => {
          if (result.type === 'error') {
            xtermInstance.current?.write(`\x1b[31m[ERROR]\x1b[0m ${result.content}\r\n`);
          } else {
            xtermInstance.current?.write(`[${result.type.toUpperCase()}] ${result.source}: ${result.content}\r\n`);
            if (result.metadata) {
              xtermInstance.current?.write(`  Metadata: ${JSON.stringify(result.metadata)}\r\n`);
            }
            if (result.visualization) {
              xtermInstance.current?.write(`  Visualization: ${result.visualization.type}\r\n`);
            }
          }
        });
        if (response.synthesizedAnswer) {
          xtermInstance.current.write(`\r\n\x1b[35mSynthesized Answer:\x1b[0m ${response.synthesizedAnswer}\r\n`);
        }
        xtermInstance.current.write('\r\n'); // Add a blank line for spacing
        xtermInstance.current.focus();
      }

    } catch (error) {
      console.error("Query processing error:", error);
      const errorResult = { type: 'error' as const, source: 'Client Error', content: 'An unexpected error occurred.' };
      setOutput([errorResult]);
      setSynthesizedAnswer('Error processing your request.');
      if (xtermInstance.current) {
        xtermInstance.current.write(`\x1b[31m[ERROR]\x1b[0m An unexpected error occurred.\r\n\r\n`);
        xtermInstance.current.focus();
      }
    } finally {
      setIsLoading(false);
    }
  }, [history]); // Include history in dependencies

  useEffect(() => {
    if (terminalRef.current) {
      const term = new Terminal({
        cursorBlink: true,
        theme: {
          background: '#1e1e1e',
          foreground: '#d4d4d4',
          cursor: '#00ff00',
          selectionBackground: '#3a3d41',
        },
      });
      const fitAddon = new FitAddon();
      term.loadAddon(fitAddon);
      term.open(terminalRef.current);
      fitAddon.fit();

      term.write('Welcome to the Exocortex Data Stream.\r\n');
      term.write('Type "help" for assistance.\r\n\r\n');
      term.write('> '); // Initial prompt

      term.onData(data => {
        const command = data.replace('\r', ''); // Handle Enter key
        if (command === '\x7f') { // Handle Backspace
          term.write('\b \b'); // Erase character
        } else if (command === '\x03') { // Handle Ctrl+C
          term.write('^C\r\n');
          setInput(''); // Clear input field
          // Optionally cancel ongoing operations here
        } else if (command === '\x1b[A') { // Up Arrow (History)
          if (history.length > 0) {
            const newIndex = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
            setHistoryIndex(newIndex);
            const prevQuery = history[newIndex].query;
            setInput(prevQuery);
            term.write(`\r\x1b[K> ${prevQuery}`); // \x1b[K clears line from cursor
          }
        } else if (command === '\x1b[B') { // Down Arrow (History)
          if (historyIndex !== -1) {
            const newIndex = historyIndex + 1;
            if (newIndex < history.length) {
              setHistoryIndex(newIndex);
              const nextQuery = history[newIndex].query;
              setInput(nextQuery);
              term.write(`\r\x1b[K> ${nextQuery}`);
            } else {
              setHistoryIndex(-1);
              setInput('');
              term.write('\r\x1b[K> ');
            }
          }
        }
         else if (command.length === 1) { // Regular character input
          term.write(data);
          setInput(prev => prev + data);
        }
      });

      term.onKey(e => {
        if (e.key === 'Enter') {
          const currentInput = input.trim();
          if (currentInput) {
            processQuery(currentInput);
          } else {
            term.write('\r\n> '); // Add new prompt if input was empty
          }
          setInput(''); // Clear React state input
        }
      });

      xtermInstance.current = term;
      return () => {
        term.dispose();
      };
    }
  }, [input, processQuery, history, historyIndex]); // Add dependencies

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    // Update terminal input as well for consistency if not using arrow keys
    if (xtermInstance.current && !e.target.value.includes('\n')) { // Avoid overwriting multi-line input if supported
       // This part is tricky as terminal input is managed by onData.
       // For simplicity, we rely on onData for terminal updates.
    }
  };

  const handleInputKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault(); // Prevent default form submission if input is in a form
      const currentInput = input.trim();
      if (currentInput) {
        processQuery(currentInput);
      }
      setInput(''); // Clear React state input
    }
  };

  // Rendered output section
  const renderOutput = () => (
    <AnimatePresence>
      {output.map((line, index) => (
        <OutputLine
          key={index}
          type={line.type}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 'bold', color: '#eee' }}>[{line.type.toUpperCase()}] {line.source}</span>
            {line.metadata && <Metadata>{Object.entries(line.metadata).map(([key, value]) => `${key}: ${value}`).join(', ')}</Metadata>}
          </div>
          {line.content && <ResultContent>{line.content}</ResultContent>}
          {line.visualization && (
            <VisualizationContainer>
              {renderVisualization(line.visualization)}
            </VisualizationContainer>
          )}
        </OutputLine>
      ))}
      {synthesizedAnswer && (
        <OutputLine
          type="synthesized"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3, delay: output.length * 0.05 }}
        >
          <div style={{ fontWeight: 'bold', color: '#eee' }}>[SYNTHESIZED ANSWER]</div>
          <ResultContent>{synthesizedAnswer}</ResultContent>
        </OutputLine>
      )}
    </AnimatePresence>
  );

  return (
    <ExocortexContainer>
      <TerminalWrapper ref={terminalRef}>
        {/* Terminal will be mounted here by xterm.js */}
      </TerminalWrapper>
      {/* The input area is now primarily handled by xterm.js, but we keep this for potential future UI enhancements or fallback */}
      {/* <InputArea>
        <Prompt>> </Prompt>
        <InputField
          ref={inputRef}
          type="text"
          value={input}
          onChange={handleInputChange}
          onKeyPress={handleInputKeyPress}
          placeholder="Ask your Exocortex..."
          disabled={isLoading}
          autoFocus
        />
        {isLoading && <span style={{ marginLeft: '8px', color: '#aaa' }}>Processing...</span>}
      </InputArea> */}
      {/* The rendered output section is now primarily for visual feedback and complex visualizations */}
      {/* <div style={{ padding: '0 16px 16px 16px', backgroundColor: '#1e1e1e' }}>
        {renderOutput()}
      </div> */}
    </ExocortexContainer>
  );
};

export default ExocortexDataStream;