import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { Progress } from "./ui/progress";
import { Separator } from "./ui/separator";
import {
  Brain,
  TrendingUp,
  Clock,
  Package,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Target,
  Info,
  Lightbulb,
  Eye
} from "lucide-react";
import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";

export interface PORecommendationData {
  sku: string;
  productName: string;
  currentStock: number;
  reorderPoint: number;
  dailySalesRate: number;
  leadTimeDays: number;
  safetyBufferDays: number;
  caseQuantity: number;
  recommendedCases: number;
  recommendedUnits: number;
  estimatedCost: number;
  unitPrice: number;
  calculation: {
    currentDeficit: number;
    leadTimeDemand: number;
    safetyStock: number;
    totalNeeded: number;
    projectedInventoryAfterArrival: number;
    daysOfBuffer: number;
  };
  urgency: 'critical' | 'high' | 'medium' | 'low';
  pricingTier?: {
    current: { min: number; max: number; price: number };
    next?: { min: number; max: number; price: number; savings: number };
  };
  aiPOStatus?: {
    hasAIPO: boolean;
    poNumber?: string;
    poStatus?: 'review' | 'financial-approval' | 'approved';
    createdDate?: string;
  };
}

interface PORecommendationCardProps {
  data: PORecommendationData;
  onApply: () => void;
  onCustomize: () => void;
  onViewPO?: () => void;
}

export function PORecommendationCard({ data, onApply, onCustomize, onViewPO }: PORecommendationCardProps) {
  const [showDetails, setShowDetails] = useState(false);

  // If P.O. is already approved, don't show this card at all
  if (data.aiPOStatus?.hasAIPO && data.aiPOStatus.poStatus === 'approved') {
    return null;
  }

  // If AI already created a P.O. that's in review or financial approval
  if (data.aiPOStatus?.hasAIPO && (data.aiPOStatus.poStatus === 'review' || data.aiPOStatus.poStatus === 'financial-approval')) {
    return (
      <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800 border-2">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <CheckCircle className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  P.O. Created by AI
                </CardTitle>
                <CardDescription className="mt-1">
                  {data.productName} ({data.sku})
                </CardDescription>
              </div>
            </div>
            <Badge variant="default" className="bg-blue-600">
              {data.aiPOStatus.poStatus === 'review' ? '📋 In Review' : '💰 Financial Approval'}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <Alert className="bg-background/50">
            <CheckCircle className="h-4 w-4 text-blue-600" />
            <AlertDescription>
              <p className="font-mono mb-2">✅ AI has already created a P.O. for this product</p>
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">P.O. Number:</span>
                  <span className="font-mono">{data.aiPOStatus.poNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created Date:</span>
                  <span>{data.aiPOStatus.createdDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order Quantity:</span>
                  <span className="font-mono">{data.recommendedCases} cases ({data.recommendedUnits} units)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <span>
                    {data.aiPOStatus.poStatus === 'review' ? 'Waiting for review & approval' : 'Waiting for financial approval'}
                  </span>
                </div>
              </div>
            </AlertDescription>
          </Alert>

          <div className="text-center p-4 bg-background/50 rounded-lg border">
            <p className="text-sm text-muted-foreground mb-2">
              {data.aiPOStatus.poStatus === 'review' 
                ? '⏳ This P.O. is awaiting review by your team' 
                : '⏳ This P.O. is awaiting financial approval'}
            </p>
            <p className="text-xs text-muted-foreground">
              Once approved, this recommendation will automatically disappear
            </p>
          </div>

          <Button onClick={onViewPO} className="w-full">
            <Eye className="h-4 w-4 mr-2" />
            View P.O. in Workflow
          </Button>
        </CardContent>
      </Card>
    );
  }

  const urgencyConfig = {
    critical: {
      color: "destructive",
      icon: AlertTriangle,
      label: "URGENT - Order Immediately",
      bgColor: "bg-red-50 dark:bg-red-950/20",
      borderColor: "border-red-200 dark:border-red-800"
    },
    high: {
      color: "default",
      icon: AlertTriangle,
      label: "High Priority",
      bgColor: "bg-amber-50 dark:bg-amber-950/20",
      borderColor: "border-amber-200 dark:border-amber-800"
    },
    medium: {
      color: "secondary",
      icon: Info,
      label: "Medium Priority",
      bgColor: "bg-blue-50 dark:bg-blue-950/20",
      borderColor: "border-blue-200 dark:border-blue-800"
    },
    low: {
      color: "outline",
      icon: CheckCircle,
      label: "Low Priority",
      bgColor: "bg-green-50 dark:bg-green-950/20",
      borderColor: "border-green-200 dark:border-green-800"
    }
  };

  const config = urgencyConfig[data.urgency];
  const UrgencyIcon = config.icon;

  const arrivalDate = new Date();
  arrivalDate.setDate(arrivalDate.getDate() + data.leadTimeDays);

  return (
    <Card className={`${config.bgColor} ${config.borderColor} border-2`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <Brain className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                AI-Powered P.O. Recommendation
              </CardTitle>
              <CardDescription className="mt-1">
                {data.productName} ({data.sku})
              </CardDescription>
            </div>
          </div>
          <Badge variant={config.color as any} className="flex items-center gap-1">
            <UrgencyIcon className="h-3 w-3" />
            {config.label}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Analysis Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-background/50 rounded-lg border">
          <div>
            <div className="flex items-center gap-1 text-muted-foreground mb-1">
              <Package className="h-3 w-3" />
              <span className="text-xs">Current Stock</span>
            </div>
            <p className="font-mono">
              {data.currentStock} units
              {data.currentStock < data.reorderPoint && (
                <span className="text-xs text-destructive ml-2">
                  ⚠️ {data.calculation.currentDeficit} below target
                </span>
              )}
            </p>
          </div>
          <div>
            <div className="flex items-center gap-1 text-muted-foreground mb-1">
              <TrendingUp className="h-3 w-3" />
              <span className="text-xs">Daily Sales</span>
            </div>
            <p className="font-mono">{data.dailySalesRate} units/day</p>
          </div>
          <div>
            <div className="flex items-center gap-1 text-muted-foreground mb-1">
              <Clock className="h-3 w-3" />
              <span className="text-xs">Lead Time</span>
            </div>
            <p className="font-mono">{data.leadTimeDays} days</p>
          </div>
          <div>
            <div className="flex items-center gap-1 text-muted-foreground mb-1">
              <Target className="h-3 w-3" />
              <span className="text-xs">Safety Buffer</span>
            </div>
            <p className="font-mono">{data.safetyBufferDays} days</p>
          </div>
        </div>

        <Separator />

        {/* Recommended Order */}
        <div className="text-center p-6 bg-primary/5 rounded-lg border-2 border-primary/20">
          <div className="text-sm text-muted-foreground mb-2">💡 RECOMMENDED ORDER</div>
          <div className="space-y-1">
            <div className="text-4xl font-mono">
              {data.recommendedCases} CASES
            </div>
            <div className="text-lg text-muted-foreground">
              ({data.recommendedUnits} units)
            </div>
          </div>
          <div className="mt-4 pt-4 border-t space-y-1">
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <DollarSign className="h-4 w-4" />
              <span>Estimated Cost: ${data.estimatedCost.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>Arrival Date: ~{arrivalDate.toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Detailed Calculation Breakdown */}
        <Collapsible open={showDetails} onOpenChange={setShowDetails}>
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full">
              {showDetails ? (
                <>
                  <ChevronUp className="h-4 w-4 mr-2" />
                  Hide Detailed Calculation
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4 mr-2" />
                  View Detailed Calculation
                </>
              )}
            </Button>
          </CollapsibleTrigger>

          <CollapsibleContent className="mt-4 space-y-4">
            <div className="bg-background/50 rounded-lg border p-4 space-y-4">
              {/* Step 1 */}
              <div>
                <h4 className="flex items-center gap-2 mb-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">
                    1
                  </span>
                  Current Inventory Analysis
                </h4>
                <div className="ml-8 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Current Stock:</span>
                    <span className="font-mono">{data.currentStock} units</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Reorder Point:</span>
                    <span className="font-mono">{data.reorderPoint} units</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-destructive">Deficit:</span>
                    <span className="text-destructive">{data.calculation.currentDeficit} units ⚠️</span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Step 2 */}
              <div>
                <h4 className="flex items-center gap-2 mb-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">
                    2
                  </span>
                  Demand Forecasting
                </h4>
                <div className="ml-8 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Average Daily Sales:</span>
                    <span className="font-mono">{data.dailySalesRate} units/day</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Lead Time Period:</span>
                    <span className="font-mono">{data.leadTimeDays} days</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-muted-foreground">Expected Demand:</span>
                    <span>{data.calculation.leadTimeDemand} units</span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Step 3 */}
              <div>
                <h4 className="flex items-center gap-2 mb-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">
                    3
                  </span>
                  Safety Stock (Already in Reorder Point)
                </h4>
                <div className="ml-8 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Safety Buffer Period:</span>
                    <span className="font-mono">{data.safetyBufferDays} days</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-muted-foreground">Safety Stock:</span>
                    <span>{data.calculation.safetyStock} units</span>
                  </div>
                  <div className="text-xs text-muted-foreground italic mt-2">
                    ℹ️ This is shown for reference. The reorder point ({data.reorderPoint}) already includes this safety stock.
                  </div>
                </div>
              </div>

              <Separator />

              {/* Step 4 */}
              <div>
                <h4 className="flex items-center gap-2 mb-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">
                    4
                  </span>
                  Total Requirement
                </h4>
                <div className="ml-8 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Current Deficit:</span>
                    <span className="font-mono">{data.calculation.currentDeficit} units</span>
                  </div>
                  <div className="text-xs text-muted-foreground italic ml-4 mb-1">
                    ↳ (This already includes {data.calculation.leadTimeDemand} lead time + {data.calculation.safetyStock} safety stock)
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">NEW Lead Time Demand:</span>
                    <span className="font-mono">+ {data.calculation.leadTimeDemand} units</span>
                  </div>
                  <div className="text-xs text-muted-foreground italic ml-4 mb-1">
                    ↳ (Sales during the {data.leadTimeDays}-day delivery period)
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between font-mono">
                    <span>Total Required:</span>
                    <span>{data.calculation.totalNeeded} units</span>
                  </div>
                  <div className="text-xs text-muted-foreground italic mt-1">
                    Note: Safety stock ({data.calculation.safetyStock} units) is NOT added again - it's already in the deficit!
                  </div>
                </div>
              </div>

              <Separator />

              {/* Step 5 */}
              <div>
                <h4 className="flex items-center gap-2 mb-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">
                    5
                  </span>
                  Case Quantity Adjustment
                </h4>
                <div className="ml-8 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Case Pack Size:</span>
                    <span className="font-mono">{data.caseQuantity} units/case</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Raw Calculation:</span>
                    <span className="font-mono">
                      {(data.calculation.totalNeeded / data.caseQuantity).toFixed(2)} cases
                    </span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-muted-foreground">Rounded (full cases):</span>
                    <span>{data.recommendedCases} cases</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span>Final Order Quantity:</span>
                    <span>{data.recommendedUnits} units</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Projected Inventory Visualization */}
            <div className="bg-background/50 rounded-lg border p-4">
              <h4 className="mb-4">📊 PROJECTED INVENTORY AFTER ARRIVAL</h4>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Current: {data.currentStock} units</span>
                    <span>{Math.round((data.currentStock / data.calculation.projectedInventoryAfterArrival) * 100)}%</span>
                  </div>
                  <Progress
                    value={(data.currentStock / data.calculation.projectedInventoryAfterArrival) * 100}
                    className="h-2 bg-muted"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>After P.O. arrival: {data.calculation.projectedInventoryAfterArrival} units</span>
                    <span>100%</span>
                  </div>
                  <Progress value={100} className="h-2" />
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="inline-block w-2 h-2 bg-border" />
                  <span>Reorder Point: {data.reorderPoint} units</span>
                </div>
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    ✅ Will last approximately <strong>{data.calculation.daysOfBuffer} days</strong> at current sales rate
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Pricing Tier Optimization */}
        {data.pricingTier?.next && (
          <Alert className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
            <Lightbulb className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <AlertDescription>
              <p className="font-mono mb-2">💡 OPTIMIZATION ALERT</p>
              <p className="text-sm">
                Ordering <strong>{data.pricingTier.next.min} cases</strong> (next pricing tier) would be only{" "}
                <strong>${((data.pricingTier.next.min - data.recommendedCases) * data.caseQuantity * data.unitPrice).toLocaleString()}</strong> more but gives you:
              </p>
              <ul className="text-sm mt-2 space-y-1 ml-4">
                <li>• {(data.pricingTier.next.min - data.recommendedCases) * data.caseQuantity} extra units ({data.pricingTier.next.min - data.recommendedCases} cases)</li>
                <li>• {Math.round(((data.pricingTier.next.min - data.recommendedCases) * data.caseQuantity) / data.dailySalesRate)} more days of buffer</li>
                <li>• ${data.pricingTier.next.savings}/unit savings on all units</li>
              </ul>
            </AlertDescription>
          </Alert>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button onClick={onApply} className="flex-1">
            <CheckCircle className="h-4 w-4 mr-2" />
            Apply Recommendation
          </Button>
          <Button onClick={onCustomize} variant="outline" className="flex-1">
            Customize Values
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
