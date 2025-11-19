import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Alert, AlertDescription } from "./ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import {
  Bot,
  Settings,
  Clock,
  DollarSign,
  TrendingUp,
  ShoppingCart,
  Mail,
  AlertTriangle,
  CheckCircle2,
  Zap,
  Shield,
  Calendar,
  Package,
  Info,
  Sparkles,
  Play,
  Pause,
  History
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface AutomatedPOSettingsProps {
  brandId: string;
  brandName: string;
  onBack: () => void;
}

interface AutomationRule {
  id: string;
  enabled: boolean;
  triggerType: 'reorder_point' | 'days_until_stockout' | 'stock_percentage' | 'scheduled';
  triggerValue: number;
  bundleProducts: boolean;
  notifySupplier: boolean;
  notifyBrandManager: boolean;
  scheduleFrequency?: 'daily' | 'weekly' | 'biweekly' | 'monthly';
  scheduleDay?: string;
  scheduleTime?: string;
}

// Mock data for demonstration
const mockAutomationSettings: AutomationRule = {
  id: 'auto-1',
  enabled: true,
  triggerType: 'reorder_point',
  triggerValue: 100, // % of reorder point
  bundleProducts: true,
  notifySupplier: true,
  notifyBrandManager: true,
  scheduleFrequency: 'daily',
  scheduleTime: '09:00'
};

const mockAutomationStats = {
  totalAutomatedPOs: 45,
  lastMonthPOs: 12,
  averageOrderValue: 15420,
  stockoutsAvoided: 8,
  timeSaved: '24 hours',
  automationUptime: 99.8,
  pendingApprovals: 2
};

const mockRecentAutomations = [
  {
    id: 'po-auto-001',
    date: '2025-10-14',
    time: '09:15 AM',
    products: 5,
    value: 12450,
    status: 'approved' as const,
    reason: 'Samsung 65" TV below reorder point (5 units < 123)'
  },
  {
    id: 'po-auto-002',
    date: '2025-10-13',
    time: '09:12 AM',
    products: 3,
    value: 8900,
    status: 'approved' as const,
    reason: 'Scheduled daily check - 3 products low'
  },
  {
    id: 'po-auto-003',
    date: '2025-10-12',
    time: '02:30 PM',
    products: 1,
    value: 15600,
    status: 'pending_approval' as const,
    reason: 'Order value exceeds auto-approval limit'
  },
  {
    id: 'po-auto-004',
    date: '2025-10-11',
    time: '09:08 AM',
    products: 7,
    value: 22300,
    status: 'pending_approval' as const,
    reason: 'Large order - requires manual review'
  },
  {
    id: 'po-auto-005',
    date: '2025-10-10',
    time: '09:05 AM',
    products: 2,
    value: 5400,
    status: 'approved' as const,
    reason: 'Products will stockout in 3 days'
  }
];

export function AutomatedPOSettings({ brandId, brandName, onBack }: AutomatedPOSettingsProps) {
  const [settings, setSettings] = useState<AutomationRule>(mockAutomationSettings);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSaving(false);
      toast.success("Automation settings saved successfully!", {
        description: `Automated P.O. is ${settings.enabled ? 'enabled' : 'disabled'} for ${brandName}`
      });
    }, 1000);
  };

  const handleTestAutomation = () => {
    toast.info("Running automation check...", {
      description: "Scanning inventory for products that need reordering"
    });

    setTimeout(() => {
      toast.success("Automation test complete!", {
        description: "Found 3 products below reorder point. P.O.s will be generated automatically."
      });
    }, 2000);
  };

  const handleToggleAutomation = (enabled: boolean) => {
    setSettings(prev => ({ ...prev, enabled }));
    
    if (enabled) {
      toast.success("🤖 Automated P.O. Enabled", {
        description: "System will now monitor inventory 24/7 and create P.O.s automatically"
      });
    } else {
      toast.info("⏸️ Automated P.O. Paused", {
        description: "You'll need to create P.O.s manually until re-enabled"
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onBack}>
                ← Back
              </Button>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Bot className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="flex items-center gap-2">
                    Automated P.O. Settings
                    <Badge variant={settings.enabled ? "default" : "secondary"}>
                      {settings.enabled ? (
                        <>
                          <Play className="h-3 w-3 mr-1" />
                          Active
                        </>
                      ) : (
                        <>
                          <Pause className="h-3 w-3 mr-1" />
                          Paused
                        </>
                      )}
                    </Badge>
                  </h1>
                  <p className="text-sm text-muted-foreground">{brandName}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleTestAutomation}>
                <Zap className="h-4 w-4 mr-2" />
                Test Automation
              </Button>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Settings"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-6 space-y-6 h-[calc(100vh-80px)] overflow-y-auto">
        {/* Stats Overview */}
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Auto P.O.s</p>
                  <p className="text-2xl font-mono mt-1">{mockAutomationStats.totalAutomatedPOs}</p>
                </div>
                <div className="p-3 rounded-lg bg-blue-500/10">
                  <Bot className="h-6 w-6 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">This Month</p>
                  <p className="text-2xl font-mono mt-1">{mockAutomationStats.lastMonthPOs}</p>
                </div>
                <div className="p-3 rounded-lg bg-green-500/10">
                  <TrendingUp className="h-6 w-6 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg Order Value</p>
                  <p className="text-2xl font-mono mt-1">
                    ${mockAutomationStats.averageOrderValue.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-purple-500/10">
                  <DollarSign className="h-6 w-6 text-purple-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Stockouts Avoided</p>
                  <p className="text-2xl font-mono mt-1">{mockAutomationStats.stockoutsAvoided}</p>
                </div>
                <div className="p-3 rounded-lg bg-green-500/10">
                  <Shield className="h-6 w-6 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* MASTER TOGGLE - Most Important Control */}
        <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-background border-primary/30">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-full bg-primary/20">
                    <Bot className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-semibold">Master Automation Toggle</h2>
                    <p className="text-muted-foreground">
                      {settings.enabled 
                        ? "System is actively monitoring inventory 24/7" 
                        : "Automation is paused - P.O.s must be created manually"
                      }
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-medium mb-1">
                    {settings.enabled ? "ON" : "OFF"}
                  </p>
                  <Badge variant={settings.enabled ? "default" : "secondary"} className="text-sm">
                    {settings.enabled ? (
                      <>
                        <Play className="h-4 w-4 mr-1" />
                        Active
                      </>
                    ) : (
                      <>
                        <Pause className="h-4 w-4 mr-1" />
                        Paused
                      </>
                    )}
                  </Badge>
                </div>
                <Switch
                  checked={settings.enabled}
                  onCheckedChange={handleToggleAutomation}
                  className="scale-150"
                />
              </div>
            </div>
            {settings.enabled && (
              <div className="mt-4 p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900 dark:text-green-100">
                      🤖 Automation is ACTIVE
                    </p>
                    <p className="text-sm text-green-800 dark:text-green-200 mt-1">
                      The system will monitor inventory 24/7 and automatically create P.O.s when products hit trigger conditions. 
                      All P.O.s will be sent directly to suppliers without manual intervention.
                    </p>
                  </div>
                </div>
              </div>
            )}
            {!settings.enabled && (
              <div className="mt-4 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-yellow-900 dark:text-yellow-100">
                      ⏸️ Automation is PAUSED
                    </p>
                    <p className="text-sm text-yellow-800 dark:text-yellow-200 mt-1">
                      You'll need to create P.O.s manually. Toggle ON to enable automatic P.O. creation.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-3 gap-6">
          {/* Main Settings */}
          <div className="col-span-2 space-y-6">

            {/* Trigger Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Trigger Conditions
                </CardTitle>
                <CardDescription>
                  When should the system automatically create P.O.s?
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Trigger Type</Label>
                  <Select
                    value={settings.triggerType}
                    onValueChange={(value: any) => setSettings(prev => ({ ...prev, triggerType: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="reorder_point">
                        When stock hits reorder point
                      </SelectItem>
                      <SelectItem value="days_until_stockout">
                        Days until stockout
                      </SelectItem>
                      <SelectItem value="stock_percentage">
                        Stock percentage threshold
                      </SelectItem>
                      <SelectItem value="scheduled">
                        Scheduled checks (daily/weekly)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {settings.triggerType === 'reorder_point' && (
                  <div className="space-y-2">
                    <Label>Reorder Point Threshold (%)</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={settings.triggerValue}
                        onChange={(e) => setSettings(prev => ({ ...prev, triggerValue: parseInt(e.target.value) }))}
                      />
                      <span className="text-sm text-muted-foreground">% of reorder point</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Create P.O. when stock drops to {settings.triggerValue}% of the reorder point.
                      Example: If ROP is 123 units, trigger at {Math.round(123 * settings.triggerValue / 100)} units.
                    </p>
                  </div>
                )}

                {settings.triggerType === 'days_until_stockout' && (
                  <div className="space-y-2">
                    <Label>Days Until Stockout</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={settings.triggerValue}
                        onChange={(e) => setSettings(prev => ({ ...prev, triggerValue: parseInt(e.target.value) }))}
                      />
                      <span className="text-sm text-muted-foreground">days</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Create P.O. when product will stockout within {settings.triggerValue} days at current sales rate.
                    </p>
                  </div>
                )}

                {settings.triggerType === 'scheduled' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Schedule Frequency</Label>
                      <Select
                        value={settings.scheduleFrequency}
                        onValueChange={(value: any) => setSettings(prev => ({ ...prev, scheduleFrequency: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="biweekly">Bi-weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Time</Label>
                      <Input
                        type="time"
                        value={settings.scheduleTime}
                        onChange={(e) => setSettings(prev => ({ ...prev, scheduleTime: e.target.value }))}
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Smart Features */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  Smart Automation Features
                </CardTitle>
                <CardDescription>
                  Optimize automated P.O. creation with AI
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="space-y-1">
                    <Label>Bundle Products by Supplier</Label>
                    <p className="text-sm text-muted-foreground">
                      Combine multiple products from the same supplier into one P.O.
                    </p>
                  </div>
                  <Switch
                    checked={settings.bundleProducts}
                    onCheckedChange={(checked) => setSettings(prev => ({ ...prev, bundleProducts: checked }))}
                  />
                </div>

                <Separator />

                <div className="p-4 rounded-lg border bg-muted/50">
                  <div className="flex items-start gap-3">
                    <Bot className="h-5 w-5 text-primary mt-0.5" />
                    <div className="space-y-1 flex-1">
                      <p className="font-medium">AI-Powered Optimization</p>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>✓ Uses AI demand forecasting for accurate quantities</li>
                        <li>✓ Accounts for lead times and safety stock</li>
                        <li>✓ Respects case quantity minimums</li>
                        <li>✓ Considers seasonal trends and demand spikes</li>
                        <li>✓ Optimizes order timing to minimize carrying costs</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Notification Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Email Notifications
                </CardTitle>
                <CardDescription>
                  Configure automatic email notifications for P.O.s
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg border-2 border-primary/20 bg-primary/5">
                  <div className="space-y-1">
                    <Label className="text-base flex items-center gap-2">
                      📧 Auto-Email Suppliers
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Automatically email P.O. directly to supplier when created
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      <strong>How it works:</strong> When automation creates a P.O., it will be sent immediately 
                      to the supplier's email address configured in your brand settings.
                    </p>
                  </div>
                  <Switch
                    checked={settings.notifySupplier}
                    onCheckedChange={(checked) => setSettings(prev => ({ ...prev, notifySupplier: checked }))}
                    className="scale-125"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg border-2 border-blue-500/20 bg-blue-500/5">
                  <div className="space-y-1">
                    <Label className="text-base flex items-center gap-2">
                      📬 Daily Summaries to Brand Managers
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Send daily summary emails to brand manager with all automated P.O.s
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      <strong>Schedule:</strong> Every day at 9:00 AM with a summary of all P.O.s created 
                      in the last 24 hours, including totals, statuses, and details.
                    </p>
                  </div>
                  <Switch
                    checked={settings.notifyBrandManager}
                    onCheckedChange={(checked) => setSettings(prev => ({ ...prev, notifyBrandManager: checked }))}
                    className="scale-125"
                  />
                </div>

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Email addresses:</strong> Configured in Brand Onboarding → {brandName} → Supplier Contacts
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Recent Automations
                </CardTitle>
                <CardDescription>
                  Last 5 auto-generated P.O.s
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {mockRecentAutomations.map((automation) => (
                  <div key={automation.id} className="p-3 rounded-lg border space-y-2">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <p className="text-sm font-mono">{automation.id}</p>
                        <p className="text-xs text-muted-foreground">
                          {automation.date} at {automation.time}
                        </p>
                      </div>
                      <Badge variant={automation.status === 'approved' ? 'default' : 'secondary'}>
                        {automation.status === 'approved' ? (
                          <>
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Approved
                          </>
                        ) : (
                          <>
                            <Clock className="h-3 w-3 mr-1" />
                            Pending
                          </>
                        )}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {automation.products} products • ${automation.value.toLocaleString()}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {automation.reason}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5" />
                  How It Works
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-start gap-2">
                  <div className="p-1 rounded-full bg-primary/10 mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                  </div>
                  <p>System checks inventory every hour for products below trigger conditions</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="p-1 rounded-full bg-primary/10 mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                  </div>
                  <p>AI calculates optimal order quantities using demand forecasting</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="p-1 rounded-full bg-primary/10 mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                  </div>
                  <p>P.O. is auto-generated and sent for approval or auto-approved based on settings</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="p-1 rounded-full bg-primary/10 mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                  </div>
                  <p>Notifications sent to supplier and brand manager automatically</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="p-1 rounded-full bg-primary/10 mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                  </div>
                  <p>You can review, modify, or cancel any automated P.O. before it's sent</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AutomatedPOSettings;
