import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Separator } from "./ui/separator";
import { 
  ArrowLeft, Save, Package, TrendingUp, AlertTriangle, 
  Globe, Warehouse, Zap, CheckCircle2 
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface VirtualWarehouseAllocationProps {
  onBack: () => void;
  productSku?: string;
}

interface AllocationRule {
  region: string;
  marketplaces: {
    name: string;
    percentage: number;
    priority: number;
  }[];
}

export default function VirtualWarehouseAllocation({ onBack, productSku }: VirtualWarehouseAllocationProps) {
  const [incomingQty, setIncomingQty] = useState(1000);
  const [allocationRules, setAllocationRules] = useState<AllocationRule[]>([
    {
      region: "US",
      marketplaces: [
        { name: "Amazon US", percentage: 50, priority: 1 },
        { name: "Walmart", percentage: 25, priority: 2 },
        { name: "eBay US", percentage: 15, priority: 3 },
        { name: "TikTok Shop", percentage: 10, priority: 4 },
      ]
    },
    {
      region: "Canada",
      marketplaces: [
        { name: "Amazon CA", percentage: 70, priority: 1 },
        { name: "Walmart CA", percentage: 30, priority: 2 },
      ]
    },
    {
      region: "UK & EU",
      marketplaces: [
        { name: "Amazon UK", percentage: 40, priority: 1 },
        { name: "Amazon DE", percentage: 30, priority: 2 },
        { name: "Amazon FR", percentage: 20, priority: 3 },
        { name: "eBay UK", percentage: 10, priority: 4 },
      ]
    },
  ]);

  const calculateAllocation = (region: AllocationRule) => {
    const totalRegionPercentage = getTotalPercentage(region);
    return region.marketplaces.map(mp => ({
      ...mp,
      units: Math.floor((incomingQty * mp.percentage) / 100),
      actualPercentage: totalRegionPercentage === 100 ? mp.percentage : (mp.percentage / totalRegionPercentage) * 100
    }));
  };

  const getTotalPercentage = (region: AllocationRule) => {
    return region.marketplaces.reduce((sum, mp) => sum + mp.percentage, 0);
  };

  const getTotalAllocated = () => {
    return allocationRules.reduce((total, region) => {
      return total + region.marketplaces.reduce((sum, mp) => sum + Math.floor((incomingQty * mp.percentage) / 100), 0);
    }, 0);
  };

  const updatePercentage = (regionIndex: number, mpIndex: number, newPercentage: number) => {
    const newRules = [...allocationRules];
    newRules[regionIndex].marketplaces[mpIndex].percentage = Math.max(0, Math.min(100, newPercentage));
    setAllocationRules(newRules);
  };

  const saveAllocation = () => {
    const totalAllocated = getTotalAllocated();
    if (totalAllocated !== incomingQty) {
      toast.warning(`Total allocation (${totalAllocated}) doesn't match incoming quantity (${incomingQty})`);
      return;
    }
    toast.success("Allocation rules saved successfully!");
  };

  const autoBalance = (regionIndex: number) => {
    const newRules = [...allocationRules];
    const region = newRules[regionIndex];
    const equalPercentage = 100 / region.marketplaces.length;
    region.marketplaces.forEach((mp, index) => {
      mp.percentage = index === region.marketplaces.length - 1 
        ? 100 - (equalPercentage * (region.marketplaces.length - 1))
        : equalPercentage;
    });
    setAllocationRules(newRules);
    toast.success(`Auto-balanced ${region.region} allocation`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <div>
                <h1 className="text-lg">Virtual Warehouse Allocation</h1>
                <p className="text-sm text-muted-foreground">
                  Configure dynamic inventory distribution across regions and marketplaces
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline">
                Load Template
              </Button>
              <Button onClick={saveAllocation}>
                <Save className="mr-2 h-4 w-4" />
                Save Rules
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Incoming Shipment Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Incoming Shipment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="incomingQty">Incoming Quantity</Label>
                <Input
                  id="incomingQty"
                  type="number"
                  value={incomingQty}
                  onChange={(e) => setIncomingQty(parseInt(e.target.value) || 0)}
                />
              </div>
              <div className="border rounded-lg p-4">
                <p className="text-sm text-muted-foreground">Total Allocated</p>
                <p className="text-2xl font-semibold">{getTotalAllocated()}</p>
              </div>
              <div className="border rounded-lg p-4">
                <p className="text-sm text-muted-foreground">Remaining</p>
                <p className={`text-2xl font-semibold ${incomingQty - getTotalAllocated() === 0 ? 'text-green-600' : 'text-yellow-600'}`}>
                  {incomingQty - getTotalAllocated()}
                </p>
              </div>
              <div className="border rounded-lg p-4">
                <p className="text-sm text-muted-foreground">Status</p>
                <div className="flex items-center gap-2 mt-1">
                  {incomingQty === getTotalAllocated() ? (
                    <><CheckCircle2 className="h-5 w-5 text-green-600" /><span className="text-sm">Balanced</span></>
                  ) : (
                    <><AlertTriangle className="h-5 w-5 text-yellow-600" /><span className="text-sm">Unbalanced</span></>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              AI-Powered Allocation Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <div className="space-y-2">
                <p className="font-semibold">Recommended Allocation Strategy</p>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• <strong>Amazon US:</strong> Increase to 55% (high velocity, low inventory risk)</li>
                  <li>• <strong>Walmart:</strong> Maintain 25% (stable performance, moderate demand)</li>
                  <li>• <strong>TikTok Shop:</strong> Increase to 15% (growing trend, +45% MoM)</li>
                  <li>• <strong>Amazon CA:</strong> Reduce to 65% (overstocked, 120 days supply)</li>
                </ul>
                <Button variant="outline" size="sm" className="mt-2">
                  Apply AI Recommendations
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Regional Allocations */}
        {allocationRules.map((region, regionIndex) => {
          const totalPercentage = getTotalPercentage(region);
          const allocations = calculateAllocation(region);
          const regionalTotal = allocations.reduce((sum, mp) => sum + mp.units, 0);

          return (
            <Card key={regionIndex}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    {region.region}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant={totalPercentage === 100 ? "default" : "destructive"}>
                      {totalPercentage}% Total
                    </Badge>
                    <Badge variant="outline">
                      {regionalTotal} units
                    </Badge>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => autoBalance(regionIndex)}
                    >
                      Auto-Balance
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {allocations.map((mp, mpIndex) => (
                    <div key={mpIndex} className="border rounded-lg p-4">
                      <div className="grid grid-cols-12 gap-4 items-center">
                        <div className="col-span-3">
                          <div className="flex items-center gap-2">
                            <Warehouse className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="font-medium">{mp.name}</p>
                              <p className="text-xs text-muted-foreground">Priority {mp.priority}</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="col-span-3">
                          <Label htmlFor={`percentage-${regionIndex}-${mpIndex}`} className="text-xs">
                            Allocation %
                          </Label>
                          <div className="flex items-center gap-2">
                            <Input
                              id={`percentage-${regionIndex}-${mpIndex}`}
                              type="number"
                              value={mp.percentage}
                              onChange={(e) => updatePercentage(regionIndex, mpIndex, parseFloat(e.target.value) || 0)}
                              className="w-20"
                              min="0"
                              max="100"
                              step="0.1"
                            />
                            <span className="text-sm text-muted-foreground">%</span>
                          </div>
                        </div>

                        <div className="col-span-2">
                          <p className="text-xs text-muted-foreground">Units</p>
                          <p className="text-lg font-semibold">{mp.units}</p>
                        </div>

                        <div className="col-span-4">
                          <p className="text-xs text-muted-foreground mb-1">Allocation Progress</p>
                          <Progress value={mp.percentage} className="h-2" />
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-4 mt-3 pt-3 border-t text-sm">
                        <div>
                          <p className="text-xs text-muted-foreground">Current Stock</p>
                          <p className="font-medium">245 units</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Days of Supply</p>
                          <p className="font-medium">34 days</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">30-Day Velocity</p>
                          <p className="font-medium">7.2 units/day</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Restock Level</p>
                          <p className="font-medium text-green-600">Optimal</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-4" />

                <div className="flex items-center justify-between text-sm">
                  <span>Regional Total:</span>
                  <span className="font-semibold">{regionalTotal} units ({totalPercentage.toFixed(1)}%)</span>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/* Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Allocation Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span>Total Incoming Quantity:</span>
                <span className="font-semibold">{incomingQty} units</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span>Total Allocated:</span>
                <span className="font-semibold">{getTotalAllocated()} units</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span>Remaining Unallocated:</span>
                <span className={`font-semibold ${incomingQty - getTotalAllocated() === 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {incomingQty - getTotalAllocated()} units
                </span>
              </div>
            </div>

            {incomingQty !== getTotalAllocated() && (
              <div className="mt-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div>
                    <p className="font-semibold">Allocation Mismatch</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      The total allocated quantity doesn't match the incoming shipment. 
                      Please adjust the percentages or use the Auto-Balance feature.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
