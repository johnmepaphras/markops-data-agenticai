import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  MessageSquare,
  Send,
  Sparkles,
  TrendingUp,
  DollarSign,
  Users,
  BarChart3,
  Lightbulb,
} from "lucide-react";

const suggestedQuestions = [
  { icon: TrendingUp, text: "What's my best performing campaign this month?" },
  { icon: DollarSign, text: "Which campaigns are at risk of exceeding budget?" },
  { icon: Users, text: "Show me hot leads from the last 7 days" },
  { icon: BarChart3, text: "Compare Meta vs Google ad performance" },
];

const sampleConversation = [
  {
    role: "user",
    content: "What's my best performing campaign this month?",
  },
  {
    role: "assistant",
    content: `Based on your current data, the **Q4 Holiday Campaign** on Meta is your top performer this month:

📊 **Key Metrics:**
- ROAS: 4.2x (42% above target)
- Conversions: 1,850
- CPA: $22.97 (15% below target)
- CTR: 1.98%

💡 **Recommendation:** Consider allocating more budget to this campaign while performance is strong. The remaining budget is $7,500 with 2 weeks left in the quarter.

Would you like me to generate a detailed report or suggest optimization strategies?`,
  },
];

export default function AIAssistant() {
  const [messages, setMessages] = useState(sampleConversation);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    setMessages([...messages, userMessage]);
    setInput("");
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = {
        role: "assistant",
        content: `I understand you're asking about "${input}". Let me analyze your marketing data...

Based on the current metrics:
- Your campaigns are performing well overall
- Total spend is at 81.5% of budget
- Lead generation is up 17% month-over-month

Would you like me to dive deeper into any specific area?`,
      };
      setMessages((prev) => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const handleSuggestion = (text: string) => {
    setInput(text);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-primary" />
          AI Assistant
        </h1>
        <p className="text-muted-foreground">Ask questions about your marketing performance in natural language</p>
      </div>

      {/* Chat Container */}
      <Card variant="glass" className="flex-1 flex flex-col min-h-0">
        <CardContent className="flex-1 flex flex-col p-0 min-h-0">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="p-4 rounded-full bg-primary/10 mb-4">
                  <Sparkles className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  How can I help you today?
                </h2>
                <p className="text-muted-foreground max-w-md">
                  Ask me anything about your campaigns, budgets, leads, or performance metrics.
                </p>
              </div>
            ) : (
              messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] p-4 rounded-2xl ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-secondary text-foreground rounded-bl-md"
                    }`}
                  >
                    {message.role === "assistant" && (
                      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-border/50">
                        <Sparkles className="w-4 h-4 text-primary" />
                        <span className="text-sm font-medium">Markops AI</span>
                      </div>
                    )}
                    <div className="whitespace-pre-wrap text-sm leading-relaxed">
                      {message.content}
                    </div>
                  </div>
                </div>
              ))
            )}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-secondary p-4 rounded-2xl rounded-bl-md">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                    <span className="text-sm text-muted-foreground">Analyzing your data...</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Suggested Questions */}
          {messages.length <= 2 && (
            <div className="px-6 pb-4">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-4 h-4 text-warning" />
                <span className="text-sm text-muted-foreground">Suggested questions</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {suggestedQuestions.map((q, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    className="justify-start h-auto py-3 px-4 text-left"
                    onClick={() => handleSuggestion(q.text)}
                  >
                    <q.icon className="w-4 h-4 mr-2 shrink-0 text-primary" />
                    <span className="text-sm">{q.text}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t border-border">
            <div className="flex items-center gap-3">
              <Input
                placeholder="Ask about your marketing performance..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                className="flex-1"
              />
              <Button onClick={handleSend} disabled={!input.trim() || isTyping}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
