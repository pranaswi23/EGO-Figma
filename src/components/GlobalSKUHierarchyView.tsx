import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { ChevronDown, ChevronRight, Globe, MapPin, Package, ShoppingCart, Edit, ExternalLink, Plus, Tag, Box } from "lucide-react";
import type { GlobalSKUMaster, RegionalSKUVariant, MFSKU, MarketplaceListing, MarketplaceIdentifier, MarketplaceSKU } from "../utils/globalSkuMasterData";
import { MarketplaceListingEditor } from "./MarketplaceListingEditor";

interface GlobalSKUHierarchyViewProps {
  globalSku: GlobalSKUMaster;
  selectedRegion?: string;
  onEdit?: (listing: MarketplaceListing) => void;
}

export function GlobalSKUHierarchyView({ globalSku, selectedRegion, onEdit }: GlobalSKUHierarchyViewProps) {
  const [expandedGlobal, setExpandedGlobal] = useState(true);
  const [expandedRegional, setExpandedRegional] = useState<Set<string>>(new Set());
  const [expandedMfsku, setExpandedMfsku] = useState<Set<string>>(new Set());
  const [expandedListings, setExpandedListings] = useState<Set<string>>(new Set());
  const [expandedIdentifiers, setExpandedIdentifiers] = useState<Set<string>>(new Set());
  const [editingListing, setEditingListing] = useState<{
    listing: MarketplaceListing;
    globalSku: string;
    regionalSku: string;
  } | null>(null);

  const toggleRegional = (id: string) => {
    setExpandedRegional(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const toggleMfsku = (id: string) => {
    setExpandedMfsku(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const toggleListing = (id: string) => {
    setExpandedListings(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const toggleIdentifier = (id: string) => {
    setExpandedIdentifiers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleEditListing = (listing: MarketplaceListing, regionalSku: string) => {
    setEditingListing({
      listing,
      globalSku: globalSku.globalSku,
      regionalSku
    });
  };

  const handleSaveListing = (listing: MarketplaceListing) => {
    onEdit?.(listing);
    setEditingListing(null);
  };

  // Filter regional variants by selected region
  const filteredRegionalVariants = selectedRegion && selectedRegion !== 'global'
    ? globalSku.regionalVariants.filter(rv => rv.region === selectedRegion)
    : globalSku.regionalVariants;

  const calculateTotalQuantity = (): number => {
    return filteredRegionalVariants.reduce((total, rv) =>
      total + (rv.mfskus || []).reduce((mfskuTotal, mfsku) =>
        mfskuTotal + (mfsku.marketplaceListings || []).reduce((listingTotal, listing) =>
          listingTotal + (listing.identifiers || []).reduce((idTotal, identifier) =>
            idTotal + (identifier.marketplaceSkus || []).reduce((skuTotal, msku) =>
              skuTotal + msku.quantity, 0
            ), 0
          ), 0
        ), 0
      ), 0
    );
  };

  return (
    <>
      <Card className="border-2 border-[#7cb342]/20">
        <CardHeader className="bg-gradient-to-r from-[#7cb342]/5 to-[#7cb342]/10">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <Globe className="h-6 w-6 text-[#7cb342] mt-1" />
              <div>
                <CardTitle className="text-xl">
                  {globalSku.title}
                </CardTitle>
                <CardDescription className="mt-1 flex items-center gap-2">
                  <span className="font-mono text-sm">{globalSku.globalSku}</span>
                  <Badge variant="outline">{globalSku.brand}</Badge>
                  <Badge variant="secondary">Total Qty: {calculateTotalQuantity()}</Badge>
                  <Badge variant="outline">{filteredRegionalVariants.length} Region(s)</Badge>
                </CardDescription>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setExpandedGlobal(!expandedGlobal)}>
              {expandedGlobal ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          </div>
        </CardHeader>

        {expandedGlobal && (
          <CardContent className="pt-6">
            <div className="space-y-4">
              {filteredRegionalVariants.map((regional) => (
                <RegionalVariantView
                  key={regional.id}
                  regional={regional}
                  globalSku={globalSku.globalSku}
                  expanded={expandedRegional.has(regional.id)}
                  onToggle={() => toggleRegional(regional.id)}
                  expandedMfsku={expandedMfsku}
                  onToggleMfsku={toggleMfsku}
                  expandedListings={expandedListings}
                  onToggleListing={toggleListing}
                  expandedIdentifiers={expandedIdentifiers}
                  onToggleIdentifier={toggleIdentifier}
                  onEditListing={handleEditListing}
                />
              ))}

              {globalSku.bundles && globalSku.bundles.length > 0 && (
                <div className="mt-6 pt-6 border-t">
                  <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    Bundle Variants
                  </h3>
                  {globalSku.bundles.map((bundle) => (
                    <Card key={bundle.id} className="mb-2">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-sm font-mono">{bundle.bundleSku}</CardTitle>
                            <CardDescription>{bundle.title}</CardDescription>
                          </div>
                          <Badge>{bundle.bundleType}</Badge>
                        </div>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        )}
      </Card>

      {editingListing && (
        <MarketplaceListingEditor
          open={true}
          onOpenChange={(open) => !open && setEditingListing(null)}
          listing={editingListing.listing}
          globalSku={editingListing.globalSku}
          regionalSku={editingListing.regionalSku}
          onSave={handleSaveListing}
        />
      )}
    </>
  );
}

interface RegionalVariantViewProps {
  regional: RegionalSKUVariant;
  globalSku: string;
  expanded: boolean;
  onToggle: () => void;
  expandedMfsku: Set<string>;
  onToggleMfsku: (id: string) => void;
  expandedListings: Set<string>;
  onToggleListing: (id: string) => void;
  expandedIdentifiers: Set<string>;
  onToggleIdentifier: (id: string) => void;
  onEditListing: (listing: MarketplaceListing, regionalSku: string) => void;
}

function RegionalVariantView({
  regional,
  globalSku,
  expanded,
  onToggle,
  expandedMfsku,
  onToggleMfsku,
  expandedListings,
  onToggleListing,
  expandedIdentifiers,
  onToggleIdentifier,
  onEditListing
}: RegionalVariantViewProps) {
  const totalQuantity = (regional.mfskus || []).reduce((total, mfsku) =>
    total + (mfsku.marketplaceListings || []).reduce((listingTotal, listing) =>
      listingTotal + (listing.identifiers || []).reduce((idTotal, identifier) =>
        idTotal + (identifier.marketplaceSkus || []).reduce((skuTotal, msku) =>
          skuTotal + msku.quantity, 0
        ), 0
      ), 0
    ), 0
  );

  return (
    <Card className="border-l-4 border-l-[#ff8c42]">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1">
            <MapPin className="h-5 w-5 text-[#ff8c42]" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm">{regional.regionalSku}</span>
                <Badge variant="outline">{regional.regionName}</Badge>
                <Badge variant="secondary">Qty: {totalQuantity}</Badge>
                <Badge variant="outline">{(regional.mfskus || []).length} MFSKU(s)</Badge>
              </div>
              {regional.pricing && (
                <p className="text-xs text-muted-foreground mt-1">
                  MSRP: {regional.pricing.msrp} {regional.pricing.currency}
                </p>
              )}
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onToggle}>
            {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>

      {expanded && (
        <CardContent>
          <div className="space-y-3 ml-8">
            {(regional.mfskus || []).map((mfsku) => (
              <MFSKUView
                key={mfsku.id}
                mfsku={mfsku}
                regionalSku={regional.regionalSku}
                expanded={expandedMfsku.has(mfsku.id)}
                onToggle={() => onToggleMfsku(mfsku.id)}
                expandedListings={expandedListings}
                onToggleListing={onToggleListing}
                expandedIdentifiers={expandedIdentifiers}
                onToggleIdentifier={onToggleIdentifier}
                onEditListing={onEditListing}
              />
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

interface MFSKUViewProps {
  mfsku: MFSKU;
  regionalSku: string;
  expanded: boolean;
  onToggle: () => void;
  expandedListings: Set<string>;
  onToggleListing: (id: string) => void;
  expandedIdentifiers: Set<string>;
  onToggleIdentifier: (id: string) => void;
  onEditListing: (listing: MarketplaceListing, regionalSku: string) => void;
}

function MFSKUView({
  mfsku,
  regionalSku,
  expanded,
  onToggle,
  expandedListings,
  onToggleListing,
  expandedIdentifiers,
  onToggleIdentifier,
  onEditListing
}: MFSKUViewProps) {
  const totalQuantity = (mfsku.marketplaceListings || []).reduce((total, listing) =>
    total + (listing.identifiers || []).reduce((idTotal, identifier) =>
      idTotal + (identifier.marketplaceSkus || []).reduce((skuTotal, msku) =>
        skuTotal + msku.quantity, 0
      ), 0
    ), 0
  );

  return (
    <Card className="border-l-4 border-l-purple-400">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1">
            <Package className="h-4 w-4 text-purple-600" />
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-sm">{mfsku.mfsku}</span>
                {mfsku.packSize && (
                  <Badge variant="outline">{mfsku.packSize}</Badge>
                )}
                {mfsku.packQuantity && (
                  <Badge variant="secondary">{mfsku.packQuantity} units/pack</Badge>
                )}
                <Badge variant="secondary">Qty: {totalQuantity}</Badge>
                <Badge variant="outline">{(mfsku.marketplaceListings || []).length} Listing(s)</Badge>
              </div>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onToggle}>
            {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>

      {expanded && (
        <CardContent>
          <div className="space-y-3 ml-6">
            {(mfsku.marketplaceListings || []).map((listing) => (
              <MarketplaceListingView
                key={listing.id}
                listing={listing}
                regionalSku={regionalSku}
                expanded={expandedListings.has(listing.id)}
                onToggle={() => onToggleListing(listing.id)}
                expandedIdentifiers={expandedIdentifiers}
                onToggleIdentifier={onToggleIdentifier}
                onEditListing={onEditListing}
              />
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

interface MarketplaceListingViewProps {
  listing: MarketplaceListing;
  regionalSku: string;
  expanded: boolean;
  onToggle: () => void;
  expandedIdentifiers: Set<string>;
  onToggleIdentifier: (id: string) => void;
  onEditListing: (listing: MarketplaceListing, regionalSku: string) => void;
}

function MarketplaceListingView({
  listing,
  regionalSku,
  expanded,
  onToggle,
  expandedIdentifiers,
  onToggleIdentifier,
  onEditListing
}: MarketplaceListingViewProps) {
  const totalQuantity = (listing.identifiers || []).reduce((total, identifier) =>
    total + (identifier.marketplaceSkus || []).reduce((sum, msku) => sum + msku.quantity, 0), 0
  );

  return (
    <Card className="border-l-4 border-l-blue-400">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1">
            <ShoppingCart className="h-4 w-4 text-blue-600" />
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-medium text-sm">{listing.marketplace}</span>
                <Badge variant="secondary">Qty: {totalQuantity}</Badge>
                <Badge variant="outline">{(listing.identifiers || []).length} Identifier(s)</Badge>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onToggle}>
              {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>

      {expanded && (
        <CardContent>
          <div className="space-y-2 ml-7">
            {(listing.identifiers || []).map((identifier) => (
              <MarketplaceIdentifierView
                key={identifier.id}
                identifier={identifier}
                regionalSku={regionalSku}
                expanded={expandedIdentifiers.has(identifier.id)}
                onToggle={() => onToggleIdentifier(identifier.id)}
                onEdit={() => onEditListing(listing, regionalSku)}
              />
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

interface MarketplaceIdentifierViewProps {
  identifier: MarketplaceIdentifier;
  regionalSku: string;
  expanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
}

function MarketplaceIdentifierView({
  identifier,
  regionalSku,
  expanded,
  onToggle,
  onEdit
}: MarketplaceIdentifierViewProps) {
  const totalQuantity = (identifier.marketplaceSkus || []).reduce((sum, msku) => sum + msku.quantity, 0);
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800 border-green-300';
      case 'Inactive': return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'Suppressed': return 'bg-red-100 text-red-800 border-red-300';
      case 'Draft': return 'bg-blue-100 text-blue-800 border-blue-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="border-l-4 border-l-amber-400">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1">
            <Tag className="h-4 w-4 text-amber-600" />
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-muted-foreground">{identifier.identifierType}:</span>
                <span className="font-mono text-xs">{identifier.identifierValue}</span>
                <Badge className={getStatusColor(identifier.status)}>{identifier.status}</Badge>
                <Badge variant="secondary">Qty: {totalQuantity}</Badge>
                <Badge variant="outline">{(identifier.marketplaceSkus || []).length} SKU(s)</Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                {identifier.listingTitle}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onEdit}>
              <Edit className="h-3 w-3" />
            </Button>
            {identifier.url && (
              <Button variant="ghost" size="sm" asChild>
                <a href={identifier.url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-3 w-3" />
                </a>
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={onToggle}>
              {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>

      {expanded && (
        <CardContent>
          <div className="space-y-2 ml-7">
            {(identifier.marketplaceSkus || []).map((msku) => (
              <MarketplaceSKUView key={msku.id} msku={msku} />
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

interface MarketplaceSKUViewProps {
  msku: MarketplaceSKU;
}

function MarketplaceSKUView({ msku }: MarketplaceSKUViewProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Available': return 'bg-green-100 text-green-800';
      case 'Out of stock': return 'bg-red-100 text-red-800';
      case 'Low Stock': return 'bg-amber-100 text-amber-800';
      case 'Reserved': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="flex items-center justify-between p-3 border rounded-lg bg-gradient-to-r from-[#7cb342]/5 to-[#ff8c42]/5">
      <div className="flex items-center gap-3">
        <Box className="h-4 w-4 text-[#7cb342]" />
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm">{msku.sku}</span>
            <Badge variant="outline" className="bg-white">{msku.fulfillmentType}</Badge>
            {msku.fnSku && (
              <span className="text-xs text-muted-foreground font-mono">FN: {msku.fnSku}</span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {msku.condition}
            {msku.notes && ` • ${msku.notes}`}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium">${msku.price.toFixed(2)}</p>
          {msku.cogs && (
            <p className="text-xs text-muted-foreground">COGS: ${msku.cogs.toFixed(2)}</p>
          )}
        </div>
        <div className="text-right">
          <Badge className={getStatusColor(msku.status)}>
            {msku.quantity} units
          </Badge>
          {msku.reorderPoint && msku.quantity < msku.reorderPoint && (
            <p className="text-xs text-amber-600 mt-1">Below reorder point</p>
          )}
        </div>
      </div>
    </div>
  );
}
