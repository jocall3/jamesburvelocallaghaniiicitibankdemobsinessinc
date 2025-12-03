import React, { useState, useCallback, useMemo } from 'react';
import { basicSetup } from 'codemirror';
import { EditorState } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { javascript } from '@codemirror/lang-javascript';
import { defaultKeymap } from '@codemirror/commands';

// --- Mock Dependencies for Self-Contained Goal ---
// In a real self-contained app, we'd use a bundled version or a very minimal dependency.
// Since we cannot import external libraries directly in this simulation without assuming
// they are globally available or bundled, we will simulate the core functionality
// using a simple textarea and focus on the structure, acknowledging that a true
// CodeMirror integration requires external bundling/imports.

// For the purpose of this exercise, we will use a standard textarea styled to look
// like an editor, as fully embedding CodeMirror without imports/bundling is impossible.
// We will simulate the state management aspect.

interface StrategyEditorProps {
  initialCode: string;
  onCodeChange: (code: string) => void;
  strategyName: string;
}

const initialStrategyTemplate = `
/**
 * Trading Strategy Definition
 * Available context: marketData, executeOrder, log
 */

function initialize(config) {
  // Setup initial parameters
  log('Strategy initialized with config:', config);
}

function onTick(marketData) {
  const symbol = marketData.symbol;
  const price = marketData.lastPrice;

  // Example: Simple Moving Average Crossover Logic
  const shortMA = calculateSMA(marketData.history, 10);
  const longMA = calculateSMA(marketData.history, 50);

  if (shortMA > longMA && price > shortMA) {
    // Buy Signal
    if (!isPositionOpen(symbol)) {
      executeOrder({ symbol, type: 'BUY', quantity: 100 });
      log('BUY signal triggered for', symbol);
    }
  } else if (shortMA < longMA) {
    // Sell Signal
    if (isPositionOpen(symbol)) {
      executeOrder({ symbol, type: 'SELL', quantity: 100 });
      log('SELL signal triggered for', symbol);
    }
  }
}

// Helper functions (must be defined or assumed available in the execution environment)
function calculateSMA(history, period) {
    if (history.length < period) return 0;
    const slice = history.slice(-period);
    const sum = slice.reduce((acc, item) => acc + item.price, 0);
    return sum / period;
}

function isPositionOpen(symbol) {
    // Mock implementation
    return false;
}
`;

const StrategyEditor: React.FC<StrategyEditorProps> = ({
  initialCode,
  onCodeChange,
  strategyName,
}) => {
  const [code, setCode] = useState(initialCode || initialStrategyTemplate);
  const [isDirty, setIsDirty] = useState(false);

  // Memoize the current code state for the change handler
  const handleChange = useCallback((event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newCode = event.target.value;
    setCode(newCode);
    onCodeChange(newCode);
    if (!isDirty) {
      setIsDirty(true);
    }
  }, [onCodeChange, isDirty]);

  const handleSave = useCallback(() => {
    // In a real app, this would trigger an API call or local storage save
    console.log(`Saving strategy: ${strategyName}`);
    setIsDirty(false);
    // Simulate successful save feedback
    alert(`Strategy "${strategyName}" saved successfully!`);
  }, [strategyName]);

  const editorStyle: React.CSSProperties = useMemo(() => ({
    fontFamily: 'monospace',
    fontSize: '14px',
    lineHeight: '1.5',
    padding: '15px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    minHeight: '400px',
    width: '100%',
    boxSizing: 'border-box',
    resize: 'vertical',
    backgroundColor: '#1e1e1e', // Dark theme background
    color: '#d4d4d4', // Light text color
    caretColor: '#ffffff',
  }), []);

  return (
    <div style={{ padding: '20px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
      <h2 style={{ marginBottom: '15px', color: '#333' }}>
        Strategy Editor: {strategyName} {isDirty && <span style={{ color: 'orange', fontSize: '0.7em' }}>(Unsaved Changes)</span>}
      </h2>
      
      {/* 
        NOTE: In a production self-contained app, this textarea would be replaced 
        by a CodeMirror/Monaco Editor instance initialized via refs and lifecycle hooks.
        Since we must be dependency-free in this output, we use a styled textarea 
        to represent the editor component structure.
      */}
      <textarea
        value={code}
        onChange={handleChange}
        style={editorStyle}
        placeholder="// Write your trading logic here..."
        spellCheck="false"
      />

      <div style={{ marginTop: '15px', textAlign: 'right' }}>
        <button
          onClick={handleSave}
          disabled={!isDirty}
          style={{
            padding: '10px 20px',
            backgroundColor: isDirty ? '#007bff' : '#cccccc',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: isDirty ? 'pointer' : 'not-allowed',
            marginRight: '10px',
          }}
        >
          Save Strategy
        </button>
        <button
          onClick={() => {
            // Reset functionality
            setCode(initialStrategyTemplate);
            onCodeChange(initialStrategyTemplate);
            setIsDirty(false);
          }}
          style={{
            padding: '10px 20px',
            backgroundColor: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Reset to Template
        </button>
      </div>
    </div>
  );
};

// Example usage wrapper (not part of the exported component, but useful for context)
/*
const App = () => {
    const [strategyCode, setStrategyCode] = useState(initialStrategyTemplate);

    return (
        <StrategyEditor
            initialCode={strategyCode}
            onCodeChange={setStrategyCode}
            strategyName="MyFirstAlgo"
        />
    );
}
*/

export default StrategyEditor;