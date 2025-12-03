import React, { useState, useRef, useEffect, useCallback } from 'react';

// --- Types ---

type Role = 'user' | 'advisor';

interface Message {
  id: number;
  role: Role;
  content: string;
  timestamp: Date;
}

// --- Mock AI Service (Internal Dependency Simulation) ---

const initialMessages: Message[] = [
  {
    id: 1,
    role: 'advisor',
    content: "Hello! I'm your AI Financial Advisor. I can help with budgeting, investment basics, and retirement planning. What are your goals today?",
    timestamp: new Date(),
  },
];

/**
 * Simulates the AI backend processing and response generation.
 * @param userInput The user's query.
 */
const mockAIResponse = async (userInput: string): Promise<string> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 500));

  const lowerInput = userInput.toLowerCase();

  if (lowerInput.includes('budget') || lowerInput.includes('spending')) {
    return "Effective budgeting starts with tracking every dollar. I recommend using the 50/30/20 rule: 50% Needs, 30% Wants, 20% Savings/Debt.";
  }
  if (lowerInput.includes('invest') || lowerInput.includes('stock')) {
    return "For beginners, low-cost index funds or ETFs are often the best starting point due to diversification and low fees. Remember to assess your risk tolerance first.";
  }
  if (lowerInput.includes('retirement') || lowerInput.includes('401k')) {
    return "Maximize contributions to tax-advantaged accounts like 401(k)s or IRAs. The power of compounding is your greatest asset in retirement planning.";
  }
  if (lowerInput.includes('debt') || lowerInput.includes('loan')) {
    return "Focus on high-interest debt first (like credit cards) using either the avalanche method (highest interest first) or the snowball method (smallest balance first).";
  }
  if (lowerInput.includes('thank') || lowerInput.includes('thanks')) {
    return "You're very welcome! I'm here whenever you need financial guidance.";
  }
  return "That's a great question. To provide the best advice, I need a bit more context. Could you specify your current financial situation or long-term objective?";
};

// --- Helper Components ---

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  // Inline Styles for self-containment
  const bubbleStyle: React.CSSProperties = {
    maxWidth: '75%',
    padding: '10px 15px',
    borderRadius: '18px',
    marginBottom: '10px',
    lineHeight: '1.4',
    fontSize: '14px',
    alignSelf: isUser ? 'flex-end' : 'flex-start',
    backgroundColor: isUser ? '#007bff' : '#ffffff',
    color: isUser ? 'white' : '#333',
    boxShadow: '0 1px 1px rgba(0,0,0,0.05)',
    border: isUser ? 'none' : '1px solid #ddd',
    // Custom corner rounding for chat aesthetics
    borderBottomRightRadius: isUser ? '4px' : '18px',
    borderBottomLeftRadius: isUser ? '18px' : '4px',
  };

  const containerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: isUser ? 'flex-end' : 'flex-start',
    width: '100%',
  };

  const timeStyle: React.CSSProperties = {
    fontSize: '10px',
    opacity: 0.7,
    marginTop: '5px',
    textAlign: isUser ? 'right' : 'left',
    color: isUser ? 'rgba(255, 255, 255, 0.8)' : '#666',
  };

  return (
    <div style={containerStyle}>
      <div style={bubbleStyle}>
        {message.content}
        <div style={timeStyle}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
};

// --- Main View Component ---

const AIAdvisorView: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom effect
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = useCallback(async (text: string) => {
    const trimmedText = text.trim();
    if (!trimmedText || isTyping) return;

    const newUserMessage: Message = {
      id: Date.now(),
      role: 'user',
      content: trimmedText,
      timestamp: new Date(),
    };

    // 1. Add user message
    setMessages(prev => [...prev, newUserMessage]);
    setInput('');

    // 2. Simulate AI response
    setIsTyping(true);

    try {
      const responseContent = await mockAIResponse(trimmedText);

      const newAdvisorMessage: Message = {
        id: Date.now() + 1,
        role: 'advisor',
        content: responseContent,
        timestamp: new Date(),
      };

      // 3. Add advisor message
      setMessages(prev => [...prev, newAdvisorMessage]);
    } catch (error) {
      console.error("AI Service Error:", error);
      const errorMessage: Message = {
        id: Date.now() + 1,
        role: 'advisor',
        content: "I apologize, the connection to the financial model failed. Please try again.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  }, [isTyping]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(input);
    }
  };

  // --- Styling Definitions (Inline for self-containment) ---
  const containerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    maxHeight: '700px',
    width: '100%',
    maxWidth: '650px',
    margin: '20px auto',
    border: '1px solid #ddd',
    borderRadius: '12px',
    overflow: 'hidden',
    fontFamily: 'Roboto, Arial, sans-serif',
    boxShadow: '0 6px 20px rgba(0,0,0,0.15)',
    backgroundColor: '#f7f9fb',
  };

  const headerStyle: React.CSSProperties = {
    padding: '15px',
    backgroundColor: '#1e88e5', // Blue 600
    color: 'white',
    textAlign: 'center',
    fontSize: '20px',
    fontWeight: '500',
    borderBottom: '1px solid #1565c0',
  };

  const chatAreaStyle: React.CSSProperties = {
    flexGrow: 1,
    padding: '15px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#eef1f5',
  };

  const inputContainerStyle: React.CSSProperties = {
    display: 'flex',
    padding: '10px',
    borderTop: '1px solid #ccc',
    backgroundColor: 'white',
    alignItems: 'center',
  };

  const inputFieldStyle: React.CSSProperties = {
    flexGrow: 1,
    padding: '12px 18px',
    border: '1px solid #ddd',
    borderRadius: '25px',
    marginRight: '10px',
    fontSize: '16px',
    outline: 'none',
    transition: 'border-color 0.2s',
    backgroundColor: isTyping ? '#f0f0f0' : 'white',
  };

  const sendButtonStyle: React.CSSProperties = {
    padding: '12px 25px',
    backgroundColor: '#1e88e5',
    color: 'white',
    border: 'none',
    borderRadius: '25px',
    cursor: input.trim() && !isTyping ? 'pointer' : 'not-allowed',
    opacity: input.trim() && !isTyping ? 1 : 0.5,
    transition: 'background-color 0.2s, opacity 0.2s',
    fontWeight: 'bold',
  };

  const typingIndicatorStyle: React.CSSProperties = {
    padding: '8px 15px',
    fontSize: '13px',
    color: '#666',
    alignSelf: 'flex-start',
    backgroundColor: '#ffffff',
    borderRadius: '18px',
    marginBottom: '10px',
    boxShadow: '0 1px 1px rgba(0,0,0,0.05)',
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        AI Financial Advisor
      </div>

      <div style={chatAreaStyle}>
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {isTyping && (
          <div style={typingIndicatorStyle}>
            Advisor is analyzing your request...
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div style={inputContainerStyle}>
        <input
          style={inputFieldStyle}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isTyping ? "Please wait for the response..." : "Ask your financial question..."}
          disabled={isTyping}
          aria-label="Chat input"
        />
        <button
          style={sendButtonStyle}
          onClick={() => handleSendMessage(input)}
          disabled={!input.trim() || isTyping}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default AIAdvisorView;