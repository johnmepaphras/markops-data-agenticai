import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { 
  Search, 
  LayoutGrid, 
  Zap, 
  Target, 
  Shield, 
  History, 
  Users,
  ExternalLink,
  Check,
  Plug,
  ArrowRight,
  Settings2
} from "lucide-react";
import { connectors, connectorCategories, connectorFeatures, Connector } from "@/lib/connectors-data";
import { cn } from "@/lib/utils";
import { ConnectorConfigModal } from "@/components/connectors/ConnectorConfigModal";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutGrid,
  Zap,
  Target,
  Shield,
  History,
  Users,
};

function ConnectorCard({ 
  connector, 
  onConfigure 
}: { 
  connector: Connector; 
  onConfigure: (connector: Connector) => void;
}) {
  return (
    <Card className="group hover:shadow-lg hover:border-primary/30 transition-all duration-300 bg-card">
      <CardContent className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg"
            style={{ backgroundColor: connector.color }}
          >
            {connector.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-foreground truncate">{connector.name}</h3>
              {connector.connected && (
                <Badge variant="success" className="shrink-0">
                  <Check className="w-3 h-3 mr-1" />
                  Connected
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{connector.description}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 mb-4">
          <Button variant="outline" size="sm" className="gap-2 text-xs">
            <div className="w-4 h-4 rounded bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
              <span className="text-[8px] text-white font-bold">L</span>
            </div>
            Looker Studio
          </Button>
          <Button variant="outline" size="sm" className="gap-2 text-xs">
            <div className="w-4 h-4 rounded bg-green-500 flex items-center justify-center">
              <span className="text-[8px] text-white font-bold">G</span>
            </div>
            Google Sheets
          </Button>
        </div>
        
        <div className="flex items-center justify-between pt-2 border-t border-border">
          <Button variant="link" size="sm" className="text-primary p-0 h-auto gap-1">
            See all fields
            <ExternalLink className="w-3 h-3" />
          </Button>
          {!connector.connected ? (
            <Button 
              size="sm" 
              className="gap-2"
              onClick={() => onConfigure(connector)}
            >
              <Plug className="w-4 h-4" />
              Connect
            </Button>
          ) : (
            <Button 
              size="sm" 
              variant="outline"
              className="gap-2"
              onClick={() => onConfigure(connector)}
            >
              <Settings2 className="w-4 h-4" />
              Configure
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  const IconComponent = iconMap[icon] || LayoutGrid;
  
  return (
    <Card className="group hover:shadow-lg hover:border-primary/30 transition-all duration-300 bg-gradient-to-br from-card to-card/50">
      <CardContent className="p-6">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
          <IconComponent className="w-6 h-6 text-primary" />
        </div>
        <h3 className="font-semibold text-foreground mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

export default function Connectors() {
  const [searchQuery, setSearchQuery] = useState("");
  const [connectorState, setConnectorState] = useState(connectors);
  const [selectedConnector, setSelectedConnector] = useState<Connector | null>(null);
  const [configModalOpen, setConfigModalOpen] = useState(false);

  const handleConfigure = (connector: Connector) => {
    setSelectedConnector(connector);
    setConfigModalOpen(true);
  };

  const handleConnect = (id: string) => {
    setConnectorState(prev => 
      prev.map(c => c.id === id ? { ...c, connected: true } : c)
    );
    setSelectedConnector(prev => prev ? { ...prev, connected: true } : null);
    
    const connector = connectorState.find(c => c.id === id);
    if (connector) {
      toast({
        title: "Connected Successfully!",
        description: `${connector.name} is now connected and syncing data.`,
      });
    }
  };

  const handleDisconnect = (id: string) => {
    setConnectorState(prev => 
      prev.map(c => c.id === id ? { ...c, connected: false } : c)
    );
    
    const connector = connectorState.find(c => c.id === id);
    if (connector) {
      toast({
        title: "Disconnected",
        description: `${connector.name} has been disconnected.`,
      });
    }
  };

  const filteredConnectors = connectorState.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getConnectorsByCategory = (categoryId: string) => 
    filteredConnectors.filter(c => c.category === categoryId);

  const connectedCount = connectorState.filter(c => c.connected).length;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-accent/5 to-background border-b border-border">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="relative max-w-7xl mx-auto px-6 py-12">
          <div className="text-center mb-8">
            <Badge variant="secondary" className="mb-4">
              <Plug className="w-3 h-3 mr-1" />
              {connectedCount} Connected
            </Badge>
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Marketing Integrations
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Connect your marketing platforms and start visualizing your data across all channels in one unified dashboard.
            </p>
          </div>
          
          {/* Search */}
          <div className="max-w-md mx-auto relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search connectors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-base bg-card border-border"
            />
          </div>
        </div>
      </div>

      {/* Connectors by Category */}
      <div className="max-w-7xl mx-auto px-6 py-12 space-y-12">
        {connectorCategories.map((category) => {
          const categoryConnectors = getConnectorsByCategory(category.id);
          if (categoryConnectors.length === 0) return null;
          
          return (
            <section key={category.id}>
              <h2 className="text-2xl font-bold text-foreground mb-6">{category.name}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categoryConnectors.map((connector) => (
                  <ConnectorCard 
                    key={connector.id} 
                    connector={connector} 
                    onConfigure={handleConfigure}
                  />
                ))}
              </div>
            </section>
          );
        })}

        {/* Features Section */}
        <section className="pt-12 border-t border-border">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              What makes our connectors different?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Enterprise-grade data integration with the flexibility and speed your marketing team needs.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {connectorFeatures.map((feature, index) => (
              <FeatureCard 
                key={index}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Configuration Modal */}
      <ConnectorConfigModal
        connector={selectedConnector}
        open={configModalOpen}
        onOpenChange={setConfigModalOpen}
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
      />
    </div>
  );
}
