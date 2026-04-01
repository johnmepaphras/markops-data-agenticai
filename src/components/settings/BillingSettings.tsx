import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, CheckCircle2, ArrowUpRight, Zap, Crown, Shield } from "lucide-react";

export function BillingSettings() {
  return (
    <div className="space-y-6">
      {/* Current Plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Current Plan
          </CardTitle>
          <CardDescription>Manage your subscription and billing</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border p-6 bg-gradient-primary/5 border-primary/20">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Crown className="w-5 h-5 text-primary" />
                  <h3 className="text-xl font-bold">Pro Plan</h3>
                  <Badge variant="success">Active</Badge>
                </div>
                <p className="text-2xl font-bold">
                  $999<span className="text-sm font-normal text-muted-foreground">/month</span>
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Billed monthly • Renews on Jan 15, 2025
                </p>
              </div>
              <Button variant="outline">
                Change Plan
                <ArrowUpRight className="w-4 h-4 ml-1" />
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-border">
              <div>
                <p className="text-sm text-muted-foreground">API Calls</p>
                <p className="text-lg font-semibold">45,231 / 100,000</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Team Members</p>
                <p className="text-lg font-semibold">4 / 10</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Campaigns</p>
                <p className="text-lg font-semibold">12 / Unlimited</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Reports</p>
                <p className="text-lg font-semibold">28 / Unlimited</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Plan Features */}
      <Card>
        <CardHeader>
          <CardTitle>Plan Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              'Unlimited campaigns',
              'Unlimited reports',
              'Up to 10 team members',
              '100,000 API calls/month',
              'All integrations',
              'Priority support',
              'Custom branding',
              'Advanced analytics',
            ].map((feature) => (
              <div key={feature} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success" />
                <span className="text-sm">{feature}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Upgrade CTA */}
      <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
        <CardContent className="py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Upgrade to Enterprise</h3>
                <p className="text-sm text-muted-foreground">
                  Unlock unlimited everything with SSO, dedicated support, and custom integrations.
                </p>
              </div>
            </div>
            <Button>
              <Shield className="w-4 h-4 mr-2" />
              Contact Sales
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Coming Soon Notice */}
      <div className="text-center py-8">
        <CreditCard className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
        <h3 className="text-lg font-medium text-foreground mb-1">Billing Management Coming Soon</h3>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Full billing management including payment methods, invoices, and usage history will be available soon.
        </p>
      </div>
    </div>
  );
}
