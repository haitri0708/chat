import React from 'react';
import { Message, Role } from '../types';
import MarkdownRenderer from './MarkdownRenderer';
import { Bot, User, AlertCircle } from 'lucide-react';

interface ChatBubbleProps {
  message: Message;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isUser = message.role === Role.USER;
  const isError = message.isError;

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-6 px-4 md:px-0`}>
      <div className={`flex max-w-[90%] md:max-w-[80%] lg:max-w-[70%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser ? 'bg-blue-600' : isError ? 'bg-red-900/50' : 'bg-gradient-to-br from-indigo-500 to-purple-600'
        }`}>
          {isUser ? (
            <User size={16} className="text-white" />
          ) : isError ? (
            <AlertCircle size={16} className="text-red-400" />
          ) : (
            <Bot size={16} className="text-white" />
          )}
        </div>

        {/* Message Content */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} min-w-0`}>
          <div className={`relative px-4 py-3 rounded-2xl shadow-sm ${
            isUser 
              ? 'bg-blue-600 text-white rounded-tr-sm' 
              : isError
                ? 'bg-red-900/20 border border-red-800 text-red-200 rounded-tl-sm'
                : 'bg-gray-800/80 border border-gray-700/50 text-gray-100 rounded-tl-sm'
          }`}>
            
            {/* Attachments */}
            {message.attachments && message.attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {message.attachments.map((att, idx) => (
                  <img 
                    key={idx}
                    src={`data:${att.mimeType};base64,${att.data}`} 
                    alt="Attachment" 
                    className="max-h-48 rounded-lg object-cover border border-gray-600/50"
                  />
                ))}
              </div>
            )}

            {/* Text */}
            <MarkdownRenderer content={message.text} />
            
          </div>
          
          {/* Status Indicators */}
          <div className="mt-1 flex items-center gap-2">
            {message.isStreaming && !isUser && (
               <span className="text-xs text-gray-400 animate-pulse">Generating...</span>
            )}
            {isError && (
              <span className="text-xs text-red-400">Failed to send</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;