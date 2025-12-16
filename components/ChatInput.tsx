import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Paperclip, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Attachment } from '../types';

interface ChatInputProps {
  onSendMessage: (text: string, attachments: Attachment[]) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [text]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if ((!text.trim() && attachments.length === 0) || isLoading) return;
    onSendMessage(text, attachments);
    setText('');
    setAttachments([]);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newAttachments: Attachment[] = [];
      
      for (let i = 0; i < e.target.files.length; i++) {
        const file = e.target.files[i];
        if (!file.type.startsWith('image/')) continue;

        try {
          const base64 = await convertToBase64(file);
          // remove prefix "data:image/xyz;base64,"
          const base64Data = base64.split(',')[1];
          newAttachments.push({
            mimeType: file.type,
            data: base64Data
          });
        } catch (err) {
          console.error("Error reading file", err);
        }
      }
      
      setAttachments(prev => [...prev, ...newAttachments]);
      // Reset input so same file can be selected again if needed
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      {/* Attachment Previews */}
      {attachments.length > 0 && (
        <div className="flex gap-3 mb-3 overflow-x-auto py-2 px-1">
          {attachments.map((att, idx) => (
            <div key={idx} className="relative group shrink-0">
              <img 
                src={`data:${att.mimeType};base64,${att.data}`} 
                alt="preview" 
                className="h-20 w-20 object-cover rounded-lg border border-gray-600"
              />
              <button
                onClick={() => removeAttachment(idx)}
                className="absolute -top-2 -right-2 bg-gray-800 text-gray-300 rounded-full p-1 border border-gray-600 hover:text-red-400 hover:border-red-400 transition-colors shadow-lg"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="relative flex items-end gap-2 bg-gray-800/90 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-2 shadow-xl ring-1 ring-white/5 focus-within:ring-blue-500/50 transition-all">
        
        {/* File Input Trigger */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-3 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-xl transition-colors shrink-0"
          title="Attach image"
          disabled={isLoading}
        >
          <Paperclip size={20} />
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          multiple
          onChange={handleFileSelect}
        />

        {/* Text Input */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything..."
          className="w-full bg-transparent text-gray-100 placeholder-gray-500 text-base max-h-[200px] py-3 focus:outline-none resize-none overflow-y-auto scrollbar-thin"
          rows={1}
          disabled={isLoading}
        />

        {/* Send Button */}
        <button
          onClick={handleSend}
          disabled={(!text.trim() && attachments.length === 0) || isLoading}
          className={`p-3 rounded-xl flex items-center justify-center transition-all duration-200 shrink-0 ${
            (!text.trim() && attachments.length === 0) || isLoading
              ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
              : 'bg-white text-gray-900 hover:bg-gray-100 shadow-lg shadow-white/10'
          }`}
        >
          {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
        </button>
      </div>
      <div className="text-center mt-2">
        <p className="text-xs text-gray-500">
          Gemini can make mistakes. Check important info.
        </p>
      </div>
    </div>
  );
};

export default ChatInput;