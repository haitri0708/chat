import React, { useState, useRef, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import ChatInput from './components/ChatInput';
import ChatBubble from './components/ChatBubble';
import { Message, Role, ModelId, Attachment } from './types';
import { streamMessage } from './services/geminiService';
import { Menu, Sparkles } from 'lucide-react';

const STORAGE_KEY = 'gemini_chat_history';

// Simple ID generator
const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15);
};

// Helper to load history from local storage
const loadHistory = (): Message[] => {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Ensure no message is stuck in loading state from a previous crashed session
      return parsed.map((m: Message) => ({ ...m, isStreaming: false }));
    }
  } catch (e) {
    console.error("Failed to load chat history:", e);
  }
  return [];
};

const App: React.FC = () => {
  // Initialize state from local storage
  const [messages, setMessages] = useState<Message[]>(loadHistory);
  const [selectedModel, setSelectedModel] = useState<ModelId>(ModelId.FLASH);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Persist messages to local storage whenever they change, BUT optimize to skip during active streaming
  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    // Optimization: Do not save partial stream states to localStorage to avoid performance hits
    if (lastMsg && lastMsg.isStreaming) {
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch (e) {
      console.warn("Failed to save chat history (likely quota exceeded):", e);
    }
  }, [messages]);

  const handleSendMessage = useCallback(async (text: string, attachments: Attachment[]) => {
    const userMsgId = generateId();
    const newUserMessage: Message = {
      id: userMsgId,
      role: Role.USER,
      text: text,
      attachments: attachments,
      timestamp: Date.now()
    };

    // Optimistically add user message
    setMessages(prev => [...prev, newUserMessage]);
    setIsTyping(true);

    // Prepare placeholder for bot message
    const botMsgId = generateId();
    const placeholderBotMessage: Message = {
      id: botMsgId,
      role: Role.MODEL,
      text: '',
      isStreaming: true,
      timestamp: Date.now()
    };
    
    setMessages(prev => [...prev, placeholderBotMessage]);

    try {
      // Use the service to stream
      await streamMessage({
        history: messages, // pass existing history
        newMessage: text,
        attachments: attachments,
        modelId: selectedModel,
        onStream: (chunkText) => {
          setMessages(prev => prev.map(msg => {
            if (msg.id === botMsgId) {
              return { ...msg, text: msg.text + chunkText };
            }
            return msg;
          }));
        }
      });

      // Finalize bot message
      setMessages(prev => prev.map(msg => {
        if (msg.id === botMsgId) {
          return { ...msg, isStreaming: false };
        }
        return msg;
      }));

    } catch (error) {
      console.error(error);
      setMessages(prev => prev.map(msg => {
        if (msg.id === botMsgId) {
          return { 
            ...msg, 
            isStreaming: false, 
            isError: true, 
            text: "I'm sorry, I encountered an error. Please try again." 
          };
        }
        return msg;
      }));
    } finally {
      setIsTyping(false);
    }
  }, [messages, selectedModel]);

  const handleClearChat = () => {
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
    setIsSidebarOpen(false); // Close sidebar on mobile when action taken
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden font-sans">
      
      {/* Sidebar */}
      <Sidebar 
        selectedModel={selectedModel}
        onSelectModel={(model) => {
          setSelectedModel(model);
          if (window.innerWidth < 768) setIsSidebarOpen(false);
        }}
        onClearChat={handleClearChat}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        
        {/* Mobile Header */}
        <div className="md:hidden flex items-center p-4 border-b border-gray-800 bg-gray-950/80 backdrop-blur z-10 sticky top-0">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 text-gray-400 hover:text-white">
            <Menu size={24} />
          </button>
          <div className="ml-2 font-semibold flex items-center gap-2">
            <Sparkles size={16} className="text-blue-500"/>
            Gemini Chat
          </div>
          <div className="ml-auto text-xs font-mono text-gray-500 bg-gray-900 px-2 py-1 rounded">
             {selectedModel === ModelId.FLASH ? 'Flash' : 'Pro'}
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto scrollbar-thin p-4 md:p-8 scroll-smooth">
          <div className="max-w-4xl mx-auto flex flex-col min-h-full">
            
            {messages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]">
                <div className="w-20 h-20 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-2xl shadow-blue-500/20">
                  <Sparkles size={40} className="text-white" />
                </div>
                <h1 className="text-3xl md:text-4xl font-bold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-white">
                  Hello, Human.
                </h1>
                <p className="text-gray-400 max-w-md text-lg">
                  I'm Gemini. I can help you with writing, learning, coding, and more.
                </p>
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                   {['Explain quantum physics', 'Write a React component', 'Analyze this image', 'Debug my code'].map((hint) => (
                     <button 
                        key={hint}
                        onClick={() => handleSendMessage(hint, [])}
                        className="px-4 py-3 bg-gray-900/50 border border-gray-800 hover:bg-gray-800 hover:border-gray-600 rounded-xl text-sm text-gray-300 transition-all text-left"
                      >
                        {hint}
                      </button>
                   ))}
                </div>
              </div>
            ) : (
              <>
                <div className="flex-1" />
                {messages.map((msg) => (
                  <ChatBubble key={msg.id} message={msg} />
                ))}
              </>
            )}
            <div ref={scrollEndRef} className="h-4" />
          </div>
        </div>

        {/* Input Area */}
        <div className="flex-none p-4 bg-gradient-to-t from-gray-950 via-gray-950 to-transparent">
           <ChatInput onSendMessage={handleSendMessage} isLoading={isTyping} />
        </div>

      </div>
    </div>
  );
};

export default App;