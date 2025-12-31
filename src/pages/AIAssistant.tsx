import { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, PanelLeftClose, PanelLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatMessage } from "@/components/ai/ChatMessage";
import { ChatInput } from "@/components/ai/ChatInput";
import { ConversationSidebar } from "@/components/ai/ConversationSidebar";
import { SuggestedQueries } from "@/components/ai/SuggestedQueries";
import { useAIChat } from "@/hooks/useAIChat";
import { suggestedQueries } from "@/lib/ai-chat-data";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";

export default function AIAssistant() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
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
  } = useAIChat();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages, isTyping]);

  const handleAction = (action: string) => {
    switch (action) {
      case 'view-dashboard':
        navigate('/dashboard');
        break;
      case 'view-campaigns':
      case 'view-details':
        navigate('/dashboard');
        break;
      case 'view-leads':
      case 'assign-leads':
        navigate('/leads');
        break;
      case 'view-calendar':
      case 'schedule-post':
        navigate('/social-calendar');
        break;
      case 'increase-budget':
      case 'adjust-budget':
      case 'redistribute':
        navigate('/budget');
        break;
      case 'generate-report':
      case 'generate-exec-report':
      case 'custom-report':
        navigate('/reports');
        break;
      case 'manage-alerts':
      case 'create-alert':
      case 'set-alert':
        navigate('/alerts');
        break;
      case 'compare':
        sendMessage("Compare Meta vs Google performance this month");
        break;
      case 'get-recommendations':
        sendMessage("What should I do to improve my marketing performance?");
        break;
      default:
        toast({
          title: "Action triggered",
          description: `Action: ${action}`,
        });
    }
  };

  const handleSuggestedQuery = (query: string) => {
    sendMessage(query);
  };

  return (
    <div className="h-[calc(100vh-120px)] flex">
      {/* Conversation Sidebar */}
      {sidebarOpen && (
        <ConversationSidebar
          conversations={conversations}
          activeConversationId={activeConversationId}
          onSelectConversation={selectConversation}
          onNewConversation={createNewConversation}
          onDeleteConversation={deleteConversation}
          onExportConversation={exportConversation}
        />
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-background/50">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="w-5 h-5" />
            ) : (
              <PanelLeft className="w-5 h-5" />
            )}
          </Button>
          
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary to-primary/60">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">AI Assistant</h1>
              <p className="text-xs text-muted-foreground">
                {activeConversation?.title || 'Start a new conversation'}
              </p>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <ScrollArea className="flex-1 p-4">
          {!activeConversation || activeConversation.messages.length === 0 ? (
            <SuggestedQueries
              queries={suggestedQueries}
              onSelect={handleSuggestedQuery}
            />
          ) : (
            <div className="space-y-6 max-w-4xl mx-auto">
              {activeConversation.messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  onAction={handleAction}
                  onFeedback={provideFeedback}
                  isStreaming={message.id === streamingMessageId}
                />
              ))}
              
              {isTyping && !streamingMessageId && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <div className="p-4 rounded-2xl rounded-bl-md bg-secondary/80 border border-border/50">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Analyzing your data</span>
                      <span className="flex gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
                      </span>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </ScrollArea>

        {/* Input Area */}
        <ChatInput
          onSend={sendMessage}
          disabled={isTyping}
        />
      </div>
    </div>
  );
}
