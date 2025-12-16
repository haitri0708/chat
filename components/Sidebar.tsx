import React from 'react';
import { ModelId } from '../types';
import { Sparkles, Zap, MessageSquarePlus, Trash2, Box, Menu, X } from 'lucide-react';

interface SidebarProps {
  selectedModel: ModelId;
  onSelectModel: (model: ModelId) => void;
  onClearChat: () => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ selectedModel, onSelectModel, onClearChat, isOpen, onClose }) => {
  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <div className={`fixed inset-y-0 left-0 w-[280px] bg-gray-950 border-r border-gray-800 z-30 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          
          {/* Header */}
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white font-bold text-xl tracking-tight">
               <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
                 <Sparkles size={18} className="text-white" />
               </div>
               Gemini Chat
            </div>
            <button onClick={onClose} className="md:hidden text-gray-400 hover:text-white">
              <X size={24} />
            </button>
          </div>

          {/* New Chat Button */}
          <div className="px-4 mb-6">
            <button 
              onClick={() => {
                onClearChat();
                if (window.innerWidth < 768) onClose();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 bg-gray-900 border border-gray-800 hover:bg-gray-800 hover:border-gray-700 text-white rounded-xl transition-all duration-200 group"
            >
              <MessageSquarePlus size={20} className="text-gray-400 group-hover:text-blue-400 transition-colors" />
              <span className="font-medium">New Chat</span>
            </button>
          </div>

          {/* Model Selector */}
          <div className="px-4 mb-6">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-2">
              Model
            </h3>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => onSelectModel(ModelId.FLASH)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 border ${
                  selectedModel === ModelId.FLASH
                    ? 'bg-blue-900/20 border-blue-500/50 text-blue-100 shadow-inner'
                    : 'bg-transparent border-transparent text-gray-400 hover:bg-gray-900 hover:text-gray-200'
                }`}
              >
                <Zap size={18} className={selectedModel === ModelId.FLASH ? 'text-blue-400' : 'text-gray-500'} />
                <div>
                  <div className="font-medium text-sm">Gemini 2.5 Flash</div>
                  <div className="text-xs opacity-70">Fast & Efficient</div>
                </div>
              </button>

              <button
                onClick={() => onSelectModel(ModelId.PRO)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 border ${
                  selectedModel === ModelId.PRO
                    ? 'bg-purple-900/20 border-purple-500/50 text-purple-100 shadow-inner'
                    : 'bg-transparent border-transparent text-gray-400 hover:bg-gray-900 hover:text-gray-200'
                }`}
              >
                <Box size={18} className={selectedModel === ModelId.PRO ? 'text-purple-400' : 'text-gray-500'} />
                <div>
                  <div className="font-medium text-sm">Gemini 3.0 Pro</div>
                  <div className="text-xs opacity-70">Complex Reasoning</div>
                </div>
              </button>
            </div>
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Footer / Clear All */}
          <div className="p-4 border-t border-gray-800/50">
             <button 
                onClick={onClearChat}
                className="flex items-center gap-3 w-full px-4 py-2 text-gray-500 hover:text-red-400 hover:bg-red-900/10 rounded-lg transition-colors text-sm"
              >
                <Trash2 size={16} />
                Clear Conversation
              </button>
          </div>

        </div>
      </div>
    </>
  );
};

export default Sidebar;