```typescript
import React, { useState, useRef, useEffect } from 'react';
import { useDebounce } from 'use-debounce';
import {
  Input,
  Button,
  Stack,
  Text,
  Box,
  useTheme,
  CircularProgress,
  IconButton,
  Tooltip,
} from '@mui/joy';
import SendIcon from '@mui/icons-material/Send';
import ClearIcon from '@mui/icons-material/Clear';

// Define types for the console's state
interface Message {
  text: string;
  isUser: boolean;
  isLoading?: boolean; // Indicates if the response is loading
  error?: string; // Error message, if any
  // You can add more properties like timestamps, etc.
}

interface NaturalLanguageConsoleProps {
  onQuery: (query: string) => Promise<string | undefined>;
  initialInstructions?: string;
  className?: string;
}


const NaturalLanguageConsole: React.FC<NaturalLanguageConsoleProps> = ({
  onQuery,
  initialInstructions,
  className,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<Message[]>(() => {
    return initialInstructions ? [{ text: initialInstructions, isUser: false }] : [];
  });
  const [isSending, setIsSending] = useState(false);
  const [debouncedInputValue] = useDebounce(inputValue, 300); // Debounce input
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const theme = useTheme();

  useEffect(() => {
    // Scroll to the bottom of the chat container whenever messages update
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  };

  const handleSubmit = async () => {
    if (debouncedInputValue.trim() === '' || isSending) {
      return; // Prevent sending empty or multiple requests.
    }

    const userQuery = debouncedInputValue.trim();
    const newMessage: Message = { text: userQuery, isUser: true };
    setMessages(prevMessages => [...prevMessages, newMessage]); // Add user's query immediately
    setInputValue(''); // Clear the input field
    setIsSending(true);


    try {
      const loadingMessage: Message = { text: "Loading...", isUser: false, isLoading: true };
      setMessages(prevMessages => [...prevMessages, loadingMessage]);
      const responseText = await onQuery(userQuery);

      if (responseText) {
        const newResponseMessage: Message = { text: responseText, isUser: false };
        setMessages(prevMessages => {
          const newMessages = [...prevMessages];
          // Find and replace the loading message with the actual response
          const loadingIndex = newMessages.findIndex(msg => msg.isLoading === true);
          if (loadingIndex !== -1) {
            newMessages.splice(loadingIndex, 1, newResponseMessage);
          } else {
            newMessages.push(newResponseMessage);
          }
          return newMessages;
        });
      } else {
        setMessages(prevMessages => {
           const newMessages = [...prevMessages];
          // Find and replace the loading message with the actual response
          const loadingIndex = newMessages.findIndex(msg => msg.isLoading === true);
          if (loadingIndex !== -1) {
            newMessages.splice(loadingIndex, 1, {text: "Sorry, I was unable to process that request.", isUser: false, error: "API Error"});
          }
          return newMessages;
        });
      }
    } catch (error: any) {
        console.error("Error processing query:", error);
        setMessages(prevMessages => {
          const newMessages = [...prevMessages];
          // Find and replace the loading message with the actual response
          const loadingIndex = newMessages.findIndex(msg => msg.isLoading === true);
          if (loadingIndex !== -1) {
            newMessages.splice(loadingIndex, 1, {text: `An error occurred: ${error.message || 'Unknown error'}`, isUser: false, error: "API Error"});
          }
          return newMessages;
        });
    } finally {
      setIsSending(false);
    }
  };

  const handleClearChat = () => {
      setMessages(initialInstructions ? [{ text: initialInstructions, isUser: false }] : []);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleSubmit();
      event.preventDefault(); // Prevent form submission if inside a form
    }
  };

  return (
    <Stack
      spacing={1}
      sx={{
        width: '100%',
        height: '100%',
        ... (className ? {className: className} : {}), // Apply custom styles if provided
      }}
    >
      <Box
        ref={chatContainerRef}
        sx={{
          flexGrow: 1,
          overflowY: 'auto',
          padding: 1,
          backgroundColor: theme.palette.background.level1, // Or a subtle background color
          borderRadius: 1,
          border: `1px solid ${theme.palette.divider}`, // Add a subtle border
        }}
      >
        {messages.map((message, index) => (
          <Box
            key={index}
            sx={{
              marginBottom: 1,
              display: 'flex',
              flexDirection: message.isUser ? 'row-reverse' : 'row',
            }}
          >
            <Stack
              direction="column"
              spacing={0.5}
              sx={{
                maxWidth: '75%',
                borderRadius: 1,
                padding: 1,
                backgroundColor: message.isUser ? theme.palette.primary.soft : theme.palette.background.surface,
                color: message.isUser ? theme.palette.primary.main : 'inherit',
              }}
            >
              {message.isLoading && (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <CircularProgress size={16} sx={{ marginRight: 0.5 }} />
                    <Text level="body3">Loading...</Text>
                </Box>
              )}
              {message.error && (
                  <Text level="body3" color="danger">
                      {message.error}
                  </Text>
              )}
              <Text level="body2" >
                {message.text}
              </Text>
            </Stack>
          </Box>
        ))}
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          padding: 1,
          borderTop: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Input
          placeholder="Ask me anything..."
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          endDecorator={
              <Stack direction="row" spacing={0.5} sx={{ pr: 0.5 }}>
                  <Tooltip title="Clear Chat">
                      <IconButton variant="plain" size="sm" onClick={handleClearChat}>
                          <ClearIcon />
                      </IconButton>
                  </Tooltip>
                  <Button
                    variant="solid"
                    color="primary"
                    endIcon={<SendIcon />}
                    onClick={handleSubmit}
                    disabled={isSending || inputValue.trim() === ''}
                  >
                    {isSending ? (
                      <CircularProgress size={24} />
                    ) : (
                      'Send'
                    )}
                  </Button>
              </Stack>
          }
          sx={{ flexGrow: 1 }}
        />
      </Box>
    </Stack>
  );
};

export default NaturalLanguageConsole;
```