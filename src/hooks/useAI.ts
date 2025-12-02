import { useContext } from 'react';
import { AIContext, IAIContext } from '../context/AIContext';

/**
 * Custom hook to access the global AI context.
 * This provides a clean and type-safe way for components to interact with all aspects of the AI system,
 * from model management and agent control to security and ethics governance.
 *
 * This hook must be used within a component that is a descendant of the AIContextProvider.
 *
 * @returns {IAIContext} The full AI context object, including the comprehensive state and all available action dispatchers.
 * @throws {Error} If the hook is used outside of an AIContextProvider, ensuring proper application structure.
 *
 * @example
 * // In a React component:
 * import { useAI } from '../hooks/useAI';
 *
 * const MyComponent = () => {
 *   const { state, generateText, createAgent } = useAI();
 *
 *   const handleGenerate = async () => {
 *     const response = await generateText("What is the future of AI?");
 *     console.log(response.text);
 *   };
 *
 *   const activeAgentName = state.activeAgentId ? state.agents.find(a => a.id === state.activeAgentId)?.name : 'None';
 *
 *   return (
 *     <div>
 *       <p>Active Model: {state.activeModelId}</p>
 *       <p>Active Agent: {activeAgentName}</p>
 *       <button onClick={handleGenerate}>Generate Text</button>
 *     </div>
 *   );
 * };
 */
export const useAI = (): IAIContext => {
  const context = useContext(AIContext);

  if (context === undefined) {
    throw new Error('useAI must be used within an AIContextProvider');
  }

  return context;
};