import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, FileBarChart, Target, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const actions = [
  { 
    name: "Ask AI", 
    icon: Sparkles, 
    href: "/ai-assistant",
    color: "bg-gradient-to-r from-primary to-accent",
  },
  { 
    name: "Add Campaign", 
    icon: Target, 
    href: "/dashboard",
    color: "bg-success",
  },
  { 
    name: "Generate Report", 
    icon: FileBarChart, 
    href: "/reports",
    color: "bg-info",
  },
];

export function QuickActionsFAB() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleAction = (href: string) => {
    navigate(href);
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col-reverse items-end gap-3">
      {/* Action buttons */}
      <div
        className={cn(
          "flex flex-col-reverse gap-2 transition-all duration-300",
          isOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
        )}
      >
        {actions.map((action, index) => (
          <div
            key={action.name}
            className="flex items-center gap-3"
            style={{
              transitionDelay: isOpen ? `${index * 50}ms` : '0ms',
            }}
          >
            <span className="px-3 py-1.5 rounded-lg bg-popover border border-border shadow-lg text-sm font-medium text-foreground whitespace-nowrap">
              {action.name}
            </span>
            <Button
              size="icon"
              className={cn(
                "w-12 h-12 rounded-full shadow-lg transition-transform hover:scale-110",
                action.color,
                "text-primary-foreground"
              )}
              onClick={() => handleAction(action.href)}
            >
              <action.icon className="w-5 h-5" />
            </Button>
          </div>
        ))}
      </div>

      {/* Main FAB button */}
      {/* <Button
        size="icon"
        className={cn(
          "w-14 h-14 rounded-full shadow-xl transition-all duration-300",
          "bg-gradient-to-r from-primary to-accent hover:shadow-primary/25 hover:shadow-2xl",
          isOpen && "rotate-45"
        )}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close quick actions" : "Open quick actions"}
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <Plus className="w-6 h-6" />
        )}
      </Button> */}

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-background/50 backdrop-blur-sm -z-10"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
