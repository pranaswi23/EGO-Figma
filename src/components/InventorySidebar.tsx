import { useState } from "react";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "./ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { ChevronDown, Filter, RotateCcw, Bookmark } from "lucide-react";

export function InventorySidebar() {
  const [quickFiltersOpen, setQuickFiltersOpen] = useState(true);
  const [advancedFiltersOpen, setAdvancedFiltersOpen] = useState(false);
  const [savedFiltersOpen, setSavedFiltersOpen] = useState(false);

  return (
    <div className="w-64 border-r bg-card p-4 space-y-6">
      {/* Quick Filters */}
      <div>
        <Button 
          variant="ghost" 
          className="w-full justify-start px-2 py-1 h-auto font-medium"
          asChild
        >
          <span>All listings</span>
        </Button>
        
        <div className="mt-2 space-y-1">
          <Button variant="ghost" className="w-full justify-start px-2 py-1 h-auto text-sm" size="sm">
            All <Badge variant="secondary" className="ml-auto">256</Badge>
          </Button>
          <Button variant="ghost" className="w-full justify-start px-2 py-1 h-auto text-sm" size="sm">
            Complete action <Badge variant="destructive" className="ml-auto">18</Badge>
          </Button>
          <Button variant="ghost" className="w-full justify-start px-2 py-1 h-auto text-sm" size="sm">
            Advance listings <Badge variant="secondary" className="ml-auto">1</Badge>
          </Button>
          <Button variant="ghost" className="w-full justify-start px-2 py-1 h-auto text-sm" size="sm">
            Optimize listings
          </Button>
        </div>
      </div>

      {/* Advanced Filters */}
      <Collapsible open={quickFiltersOpen} onOpenChange={setQuickFiltersOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="w-full justify-between px-2 py-1 h-auto">
            Quick Filters
            <ChevronDown className={`h-4 w-4 transition-transform ${quickFiltersOpen ? 'rotate-180' : ''}`} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-3 mt-2">
          <div>
            <label className="text-sm font-medium mb-2 block">Status</label>
            <Select defaultValue="all">
              <SelectTrigger className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="suppressed">Suppressed</SelectItem>
                <SelectItem value="out-of-stock">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Fulfillment</label>
            <Select defaultValue="all">
              <SelectTrigger className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="fba">Fulfilled by Amazon</SelectItem>
                <SelectItem value="fbm">Fulfilled by Merchant</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Listing Status</label>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="w-full justify-between h-8">
                  Select Status
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-full">
                <DropdownMenuItem>Active</DropdownMenuItem>
                <DropdownMenuItem>Inactive</DropdownMenuItem>
                <DropdownMenuItem>Suppressed</DropdownMenuItem>
                <DropdownMenuItem>Incomplete</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Under Review</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Advanced Filters */}
      <Collapsible open={advancedFiltersOpen} onOpenChange={setAdvancedFiltersOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="w-full justify-between px-2 py-1 h-auto">
            <span className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Advanced Filters
            </span>
            <ChevronDown className={`h-4 w-4 transition-transform ${advancedFiltersOpen ? 'rotate-180' : ''}`} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-3 mt-2">
          <div>
            <label className="text-sm font-medium mb-2 block">Price Range</label>
            <div className="flex gap-2">
              <input 
                type="number" 
                placeholder="Min" 
                className="flex h-8 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
              <input 
                type="number" 
                placeholder="Max" 
                className="flex h-8 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Inventory Level</label>
            <Select defaultValue="all">
              <SelectTrigger className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="high">High Stock (&gt;50)</SelectItem>
                <SelectItem value="medium">Medium Stock (10-50)</SelectItem>
                <SelectItem value="low">Low Stock (1-9)</SelectItem>
                <SelectItem value="zero">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Performance</label>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="w-full justify-between h-8">
                  Select Performance
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-full">
                <DropdownMenuItem>High Performing</DropdownMenuItem>
                <DropdownMenuItem>Average Performing</DropdownMenuItem>
                <DropdownMenuItem>Low Performing</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>No Sales</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Saved Filters */}
      <Collapsible open={savedFiltersOpen} onOpenChange={setSavedFiltersOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="w-full justify-between px-2 py-1 h-auto">
            <span className="flex items-center gap-2">
              <Bookmark className="h-4 w-4" />
              Saved Filters
            </span>
            <ChevronDown className={`h-4 w-4 transition-transform ${savedFiltersOpen ? 'rotate-180' : ''}`} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-2 mt-2">
          <Button variant="ghost" className="w-full justify-start px-2 py-1 h-auto text-sm" size="sm">
            Low Stock Items
          </Button>
          <Button variant="ghost" className="w-full justify-start px-2 py-1 h-auto text-sm" size="sm">
            High Performers
          </Button>
          <Button variant="ghost" className="w-full justify-start px-2 py-1 h-auto text-sm" size="sm">
            Need Attention
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="w-full justify-between h-8 mt-2">
                Manage Saved Filters
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-full">
              <DropdownMenuItem>Save Current Filters</DropdownMenuItem>
              <DropdownMenuItem>Edit Saved Filters</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Delete Saved Filters</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CollapsibleContent>
      </Collapsible>

      {/* Reset Filters */}
      <div className="pt-4 border-t">
        <Button variant="outline" size="sm" className="w-full">
          <RotateCcw className="mr-2 h-4 w-4" />
          Reset All Filters
        </Button>
      </div>
    </div>
  );
}