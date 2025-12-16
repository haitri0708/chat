import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { Message, Role, ModelId, Attachment } from "../types";

// Initialize the Gemini API client
// Per guidelines: apiKey must be from process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface SendMessageParams {
  history: Message[];
  newMessage: string;
  attachments?: Attachment[];
  modelId: ModelId;
  onStream: (chunkText: string) => void;
}

const MAX_HISTORY = 30; // Optimization: Limit context window

export const streamMessage = async ({
  history,
  newMessage,
  attachments,
  modelId,
  onStream
}: SendMessageParams): Promise<string> => {
  
  // Transform application message history to API history format
  // Optimization: Slice history to the last MAX_HISTORY items to ensure efficient payload and avoid token limits
  const chatHistory = history
    .filter(msg => !msg.isError)
    .slice(-MAX_HISTORY)
    .map(msg => ({
      role: msg.role,
      parts: msg.attachments && msg.attachments.length > 0 
        ? [
            ...msg.attachments.map(att => ({ inlineData: { mimeType: att.mimeType, data: att.data } })),
            { text: msg.text }
          ]
        : [{ text: msg.text }]
    }));

  try {
    const chat: Chat = ai.chats.create({
      model: modelId,
      history: chatHistory,
      config: {
        // Optimization: Ensure output isn't cut off but also doesn't run infinitely
        // systemInstruction can be added here if needed
      }
    });

    // Prepare current message content
    // chat.sendMessageStream accepts `message` which can be string or parts array
    let messageContent: any = newMessage;
    if (attachments && attachments.length > 0) {
      messageContent = [
        ...attachments.map(att => ({ inlineData: { mimeType: att.mimeType, data: att.data } })),
        { text: newMessage }
      ];
    }

    const result = await chat.sendMessageStream({ message: messageContent });
    
    let fullResponse = "";

    for await (const chunk of result) {
      const c = chunk as GenerateContentResponse;
      const text = c.text;
      if (text) {
        fullResponse += text;
        onStream(text);
      }
    }

    return fullResponse;

  } catch (error) {
    console.error("Error streaming message:", error);
    throw error;
  }
};