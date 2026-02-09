import { useState, useEffect, useCallback } from "react";
import { 
  Message, 
  Conversation, 
  UploadedFile,
  generateMockResponse, 
  generateMessageId, 
  generateConversationId,
  saveConversations,
  loadConversations,
  saveActiveConversationId,
  loadActiveConversationId,
} from "@/lib/ai-chat-data";
import { toast } from "@/hooks/use-toast";

export function useAIChat() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);

  // Load conversations from localStorage on mount
  useEffect(() => {
    const stored = loadConversations();
    setConversations(stored);
    
    const activeId = loadActiveConversationId();
    if (activeId && stored.some(c => c.id === activeId)) {
      setActiveConversationId(activeId);
    }
  }, []);

  // Save conversations to localStorage whenever they change
  useEffect(() => {
    if (conversations.length > 0) {
      saveConversations(conversations);
    }
  }, [conversations]);

  // Save active conversation ID whenever it changes
  useEffect(() => {
    if (activeConversationId) {
      saveActiveConversationId(activeConversationId);
    }
  }, [activeConversationId]);

  const activeConversation = conversations.find(c => c.id === activeConversationId);

  const createNewConversation = useCallback(() => {
    const newConversation: Conversation = {
      id: generateConversationId(),
      title: 'New Conversation',
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    setConversations(prev => [newConversation, ...prev]);
    setActiveConversationId(newConversation.id);
    
    return newConversation.id;
  }, []);

  const selectConversation = useCallback((id: string) => {
    setActiveConversationId(id);
  }, []);

  const deleteConversation = useCallback((id: string) => {
    setConversations(prev => prev.filter(c => c.id !== id));
    
    if (activeConversationId === id) {
      const remaining = conversations.filter(c => c.id !== id);
      setActiveConversationId(remaining[0]?.id || null);
    }
    
    toast({
      title: "Conversation deleted",
      description: "The conversation has been removed.",
    });
  }, [activeConversationId, conversations]);

  const exportConversation = useCallback((id: string, format: 'txt' | 'pdf') => {
    const conversation = conversations.find(c => c.id === id);
    if (!conversation) return;

    if (format === 'txt') {
      const content = conversation.messages
        .map(m => `[${m.role.toUpperCase()}] ${m.content}`)
        .join('\n\n');
      
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${conversation.title.replace(/[^a-z0-9]/gi, '_')}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      toast({
        title: "PDF Export",
        description: "PDF export will be available soon.",
      });
    }
  }, [conversations]);

  const sendMessage = useCallback(async (content: string, files?: UploadedFile[]) => {
    let conversationId = activeConversationId;
    
    // Create a new conversation if none exists
    if (!conversationId) {
      conversationId = createNewConversation();
    }

    // Build message content including file info
    let messageContent = content;
    if (files && files.length > 0) {
      const fileNames = files.map(f => f.name).join(', ');
      if (!content) {
        messageContent = `I've uploaded a marketing report: ${fileNames}. Please analyze it.`;
      }
    }

    const userMessage: Message = {
      id: generateMessageId(),
      role: 'user',
      content: messageContent,
      timestamp: new Date().toISOString(),
      attachments: files,
    };

    // Add user message and update conversation
    setConversations(prev => prev.map(conv => {
      if (conv.id === conversationId) {
        // Update title if this is the first message
        const newTitle = conv.messages.length === 0 
          ? (files && files.length > 0 
              ? `Report Analysis: ${files[0].name.slice(0, 30)}...`
              : messageContent.slice(0, 50) + (messageContent.length > 50 ? '...' : ''))
          : conv.title;
        
        return {
          ...conv,
          title: newTitle,
          messages: [...conv.messages, userMessage],
          updatedAt: new Date().toISOString(),
        };
      }
      return conv;
    }));

    // Simulate AI response with streaming
    setIsTyping(true);
    
    // Generate response after a delay (longer for file analysis)
    const delay = files && files.length > 0 ? 2000 + Math.random() * 1000 : 1000 + Math.random() * 1000;
    await new Promise(resolve => setTimeout(resolve, delay));
    
    // Use file_upload intent if files were uploaded
    const richContent = files && files.length > 0 
      ? generateMockResponse('file_upload_analysis') 
      : generateMockResponse(messageContent);
    const aiMessageId = generateMessageId();
    
    // Start "streaming" the response
    setStreamingMessageId(aiMessageId);
    
    const aiMessage: Message = {
      id: aiMessageId,
      role: 'assistant',
      content: richContent.text,
      richContent,
      timestamp: new Date().toISOString(),
    };

    // Simulate token-by-token streaming
    const words = richContent.text.split(' ');
    let streamedContent = '';
    
    for (let i = 0; i < words.length; i++) {
      streamedContent += (i === 0 ? '' : ' ') + words[i];
      
      setConversations(prev => prev.map(conv => {
        if (conv.id === conversationId) {
          const existingAiMessage = conv.messages.find(m => m.id === aiMessageId);
          
          if (existingAiMessage) {
            return {
              ...conv,
              messages: conv.messages.map(m => 
                m.id === aiMessageId 
                  ? { ...m, content: streamedContent }
                  : m
              ),
              updatedAt: new Date().toISOString(),
            };
          } else {
            return {
              ...conv,
              messages: [...conv.messages, { ...aiMessage, content: streamedContent }],
              updatedAt: new Date().toISOString(),
            };
          }
        }
        return conv;
      }));
      
      await new Promise(resolve => setTimeout(resolve, 30 + Math.random() * 20));
    }

    // Add rich content after streaming is complete
    setConversations(prev => prev.map(conv => {
      if (conv.id === conversationId) {
        return {
          ...conv,
          messages: conv.messages.map(m => 
            m.id === aiMessageId 
              ? { ...m, content: richContent.text, richContent }
              : m
          ),
          updatedAt: new Date().toISOString(),
        };
      }
      return conv;
    }));

    setIsTyping(false);
    setStreamingMessageId(null);
  }, [activeConversationId, createNewConversation]);

  const provideFeedback = useCallback((messageId: string, feedback: 'positive' | 'negative') => {
    setConversations(prev => prev.map(conv => ({
      ...conv,
      messages: conv.messages.map(m => 
        m.id === messageId ? { ...m, feedback } : m
      ),
    })));

    toast({
      title: feedback === 'positive' ? "Thanks for the feedback!" : "We'll improve",
      description: feedback === 'positive' 
        ? "Glad this was helpful." 
        : "We'll work on providing better responses.",
    });
  }, []);

  return {
    conversations,
    activeConversation,
    activeConversationId,
    isTyping,
    streamingMessageId,
    createNewConversation,
    selectConversation,
    deleteConversation,
    exportConversation,
    sendMessage,
    provideFeedback,
  };
}
