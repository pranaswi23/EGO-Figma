/**
 * AI SKU Mapper/Linker Component
 * Phase 3: Maps MFR SKUs to Global/Regional SKUs using AI similarity matching
 */

import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { toast } from 'sonner@2.0.3';
import {
  Wand2,
  Link as LinkIcon,
  Unlink,
  CheckCircle,
  AlertTriangle,
  Eye,
  Edit,
  ArrowRight,
  Loader2,
  Info,
  Zap
} from 'lucide-react';
import { StagedProduct } from '../utils/productDataTypes';
import { GlobalSKU } from '../utils/skuHierarchyService';

interface SKULinkerProps {
  stagedProduct: StagedProduct;
  onLinkingComplete: (globalSku?: string, regionalSku?: string) => void;
  existingGlobalSkus: GlobalSKU[];
}

interface SKUMapping {
  stagedProductId: string;
  mfrSku: string;
  suggestedGlobalSku?: string;
  suggestedRegionalSku?: string;
  confidence: number;
  reason: string;
  manualOverride: boolean;
  relatedMfrSkus?: string[];
}

export default function SKULinker({ stagedProduct, onLinkingComplete, existingGlobalSkus }: SKULinkerProps) {
  const [mapping, setMapping] = useState<SKUMapping | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedGlobalSku, setSelectedGlobalSku] = useState('');
  const [selectedRegionalSku, setSelectedRegionalSku] = useState('');
  const [manualMode, setManualMode] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    performAIMapping();
  }, [stagedProduct]);

  /**
   * AI Mapping Algorithm - Similarity matching
   */
  const performAIMapping = async () => {
    setIsAnalyzing(true);

    // Simulate AI analysis
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Extract key attributes
    const productTitle = stagedProduct.productData.title.toLowerCase();
    const productCategory = stagedProduct.productData.category.toLowerCase();
    const productBrand = stagedProduct.brandName.toLowerCase();
    
    // Find matches in existing Global SKUs
    let bestMatch: GlobalSKU | null = null;
    let bestScore = 0;
    
    for (const globalSku of existingGlobalSkus) {
      let score = 0;
      const globalTitle = globalSku.title.toLowerCase();
      const globalBrand = globalSku.brand.toLowerCase();
      
      // Brand match (high weight)
      if (globalBrand === productBrand) {
        score += 40;
      }
      
      // Title similarity (word overlap)
      const productWords = productTitle.split(' ');
      const globalWords = globalTitle.split(' ');
      const commonWords = productWords.filter(w => globalWords.includes(w) && w.length > 3);
      score += commonWords.length * 10;
      
      // Category match
      if (productCategory.includes(productCategory) || globalTitle.includes(productCategory)) {
        score += 20;
      }
      
      // Size/color/material matches
      if (stagedProduct.productData.color && globalSku.regionalSkus.some(r => 
        r.mfSKUs.some(m => m.specifications?.color === stagedProduct.productData.color)
      )) {
        score += 10;
      }
      
      if (score > bestScore) {
        bestScore = score;
        bestMatch = globalSku;
      }
    }
    
    // Determine confidence level
    let confidence = bestScore;
    if (confidence > 80) confidence = 90;
    else if (confidence > 60) confidence = 75;
    else if (confidence > 40) confidence = 50;
    else confidence = 25;
    
    // Generate reason
    let reason = '';
    if (confidence >= 75) {
      reason = `Strong match found based on brand "${stagedProduct.brandName}" and product title similarity.`;
    } else if (confidence >= 50) {
      reason = `Possible match found with ${Math.round(bestScore)}% similarity. Manual review recommended.`;
    } else if (bestMatch) {
      reason = `Weak match found. Consider creating a new Global SKU or verify manually.`;
    } else {
      reason = `No existing Global SKU found. Recommend creating new Global SKU for this product.`;
    }
    
    // Find related MFR SKUs from same brand
    const relatedMfrSkus: string[] = [];
    if (bestMatch) {
      bestMatch.regionalSkus.forEach(regional => {
        regional.mfSKUs.forEach(mfsku => {
          if (mfsku.brand === stagedProduct.brandName) {
            relatedMfrSkus.push(mfsku.sku);
          }
        });
      });
    }
    
    setMapping({
      stagedProductId: stagedProduct.id,
      mfrSku: stagedProduct.mfrSku,
      suggestedGlobalSku: bestMatch?.sku,
      suggestedRegionalSku: bestMatch?.regionalSkus[0]?.sku,
      confidence,
      reason,
      manualOverride: false,
      relatedMfrSkus: relatedMfrSkus.slice(0, 5)
    });
    
    setIsAnalyzing(false);
  };

  const handleAcceptSuggestion = () => {
    if (mapping) {
      setSelectedGlobalSku(mapping.suggestedGlobalSku || '');
      setSelectedRegionalSku(mapping.suggestedRegionalSku || '');
      setShowPreview(true);
    }
  };

  const handleManualSelection = () => {
    setManualMode(true);
  };

  const handleConfirmMapping = () => {
    onLinkingComplete(selectedGlobalSku, selectedRegionalSku);
    toast.success(`MFR SKU ${stagedProduct.mfrSku} linked successfully!`);
  };

  const handleCreateNew = () => {
    onLinkingComplete(); // No SKU = create new
    toast.info('Product will be created as new Global SKU');
  };

  if (isAnalyzing) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <Loader2 className="h-12 w-12 animate-spin text-[#7cb342] mx-auto mb-4" />
            <h3 className="font-medium mb-2">Analyzing Product...</h3>
            <p className="text-sm text-muted-foreground">
              AI is matching "{stagedProduct.productData.title}" to existing SKUs
            </p>
            <Progress value={66} className="mt-4 max-w-xs mx-auto" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!mapping) {
    return null;
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 75) return 'text-green-600';
    if (confidence >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 75) return <Badge className="bg-green-100 text-green-800">High Confidence</Badge>;
    if (confidence >= 50) return <Badge className="bg-yellow-100 text-yellow-800">Medium Confidence</Badge>;
    return <Badge className="bg-red-100 text-red-800">Low Confidence</Badge>;
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wand2 className="h-5 w-5 text-[#7cb342]" />
            AI SKU Mapping
          </CardTitle>
          <CardDescription>
            Intelligent mapping of MFR SKU to Global/Regional SKU hierarchy
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Product Info */}
          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-medium mb-2">Product to Map:</h4>
            <p className="text-sm"><strong>MFR SKU:</strong> {stagedProduct.mfrSku}</p>
            <p className="text-sm"><strong>Title:</strong> {stagedProduct.productData.title}</p>
            <p className="text-sm"><strong>Brand:</strong> {stagedProduct.brandName}</p>
            <p className="text-sm"><strong>Category:</strong> {stagedProduct.productData.category}</p>
          </div>

          {/* AI Suggestion */}
          <div className="border-2 border-[#7cb342] rounded-lg p-4 bg-green-50/50">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-[#7cb342]" />
                <h4 className="font-medium">AI Suggestion</h4>
              </div>
              {getConfidenceBadge(mapping.confidence)}
            </div>

            {mapping.suggestedGlobalSku ? (
              <>
                <div className="space-y-2 mb-3">
                  <p className="text-sm">
                    <strong>Suggested Global SKU:</strong> {mapping.suggestedGlobalSku}
                  </p>
                  <p className="text-sm">
                    <strong>Suggested Regional SKU:</strong> {mapping.suggestedRegionalSku}
                  </p>
                  <p className={`text-sm font-medium ${getConfidenceColor(mapping.confidence)}`}>
                    <strong>Confidence:</strong> {mapping.confidence}%
                  </p>
                </div>

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    {mapping.reason}
                  </AlertDescription>
                </Alert>

                {mapping.relatedMfrSkus && mapping.relatedMfrSkus.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs text-muted-foreground mb-2">
                      Related MFR SKUs in this Global SKU:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {mapping.relatedMfrSkus.map(sku => (
                        <Badge key={sku} variant="outline" className="text-xs">
                          {sku}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  {mapping.reason}
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            {mapping.suggestedGlobalSku && (
              <Button
                onClick={handleAcceptSuggestion}
                className="bg-[#7cb342] hover:bg-[#6a9c38]"
              >
                <CheckCircle className="mr-2 h-4 w-4" />
                Accept Suggestion
              </Button>
            )}
            
            <Button
              onClick={handleManualSelection}
              variant="outline"
            >
              <Edit className="mr-2 h-4 w-4" />
              Manual Selection
            </Button>
            
            <Button
              onClick={handleCreateNew}
              variant="outline"
            >
              <LinkIcon className="mr-2 h-4 w-4" />
              Create New Global SKU
            </Button>
          </div>

          {/* Manual Selection */}
          {manualMode && (
            <Card className="border-2 border-blue-200">
              <CardHeader>
                <CardTitle className="text-base">Manual SKU Selection</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Select Global SKU</Label>
                  <Select value={selectedGlobalSku} onValueChange={setSelectedGlobalSku}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose existing Global SKU" />
                    </SelectTrigger>
                    <SelectContent>
                      {existingGlobalSkus.map(gsku => (
                        <SelectItem key={gsku.sku} value={gsku.sku}>
                          {gsku.sku} - {gsku.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedGlobalSku && (
                  <div className="space-y-2">
                    <Label>Select Regional SKU</Label>
                    <Select value={selectedRegionalSku} onValueChange={setSelectedRegionalSku}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose Regional SKU" />
                      </SelectTrigger>
                      <SelectContent>
                        {existingGlobalSkus
                          .find(g => g.sku === selectedGlobalSku)
                          ?.regionalSkus.map(rsku => (
                            <SelectItem key={rsku.sku} value={rsku.sku}>
                              {rsku.sku} - {rsku.region}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <Button
                  onClick={() => setShowPreview(true)}
                  disabled={!selectedGlobalSku || !selectedRegionalSku}
                  className="w-full"
                >
                  <Eye className="mr-2 h-4 w-4" />
                  Preview Hierarchy
                </Button>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Preview SKU Hierarchy</DialogTitle>
            <DialogDescription>
              Review how this MFR SKU will fit into the hierarchy
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-muted p-4 rounded-lg space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#7cb342] text-white flex items-center justify-center text-xs font-medium">
                  G
                </div>
                <div>
                  <p className="text-sm font-medium">Global SKU</p>
                  <p className="text-xs text-muted-foreground">{selectedGlobalSku}</p>
                </div>
              </div>

              <div className="ml-11 flex items-center gap-3">
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-medium">
                  R
                </div>
                <div>
                  <p className="text-sm font-medium">Regional SKU</p>
                  <p className="text-xs text-muted-foreground">{selectedRegionalSku}</p>
                </div>
              </div>

              <div className="ml-11 flex items-center gap-3">
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                <div className="ml-11 flex items-center gap-3">
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  <div className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center text-xs font-medium">
                    M
                  </div>
                  <div>
                    <p className="text-sm font-medium">MFR SKU (NEW)</p>
                    <p className="text-xs text-muted-foreground">{stagedProduct.mfrSku}</p>
                    <p className="text-xs text-green-600 mt-1">✓ Will be added here</p>
                  </div>
                </div>
              </div>
            </div>

            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                This MFR SKU will inherit pricing, dimensions, and other attributes from its parent SKUs,
                but can have its own marketplace-specific variations.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPreview(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmMapping} className="bg-[#7cb342] hover:bg-[#6a9c38]">
              <CheckCircle className="mr-2 h-4 w-4" />
              Confirm Mapping
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
