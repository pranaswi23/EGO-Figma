import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Label } from "./ui/label";
import { toast } from "sonner@2.0.3";
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Image,
  FileText,
  Tag,
  Globe,
  Search,
  Sparkles,
  Target,
  Award,
  AlertTriangle
} from "lucide-react";

interface ProductScore {
  sku: string;
  productName: string;
  overallScore: number;
  scores: {
    completeness: number;
    seo: number;
    images: number;
    content: number;
    marketplaceReadiness: number;
  };
  issues: string[];
  improvements: string[];
  marketplaces: {
    amazon: { ready: boolean; score: number; missing: string[] };
    walmart: { ready: boolean; score: number; missing: string[] };
    ebay: { ready: boolean; score: number; missing: string[] };
  };
}

interface DataQualityScoringProps {
  onBack: () => void;
  onEditProduct?: (sku: string) => void;
}

export default function DataQualityScoring({ onBack, onEditProduct }: DataQualityScoringProps) {
  const [products, setProducts] = useState<ProductScore[]>([
    {
      sku: 'SAMSQ65-4K',
      productName: 'Samsung 65" 4K Smart TV',
      overallScore: 78,
      scores: {
        completeness: 85,
        seo: 75,
        images: 60,
        content: 90,
        marketplaceReadiness: 70
      },
      issues: [
        'Missing 2 lifestyle images',
        'A+ Content not created',
        'Backend keywords 200 chars unused'
      ],
      improvements: [
        'Add lifestyle images showing product in use',
        'Create A+ Content module',
        'Optimize backend search terms'
      ],
      marketplaces: {
        amazon: { ready: true, score: 85, missing: ['A+ Content'] },
        walmart: { ready: false, score: 65, missing: ['Video', 'Enhanced Content'] },
        ebay: { ready: true, score: 90, missing: [] }
      }
    },
    {
      sku: 'SPC-IP15P-001',
      productName: 'Smartphone Case Protective Clear Cover',
      overallScore: 92,
      scores: {
        completeness: 95,
        seo: 88,
        images: 90,
        content: 95,
        marketplaceReadiness: 92
      },
      issues: [],
      improvements: [
        'Add 360° product video for even better engagement'
      ],
      marketplaces: {
        amazon: { ready: true, score: 95, missing: [] },
        walmart: { ready: true, score: 90, missing: [] },
        ebay: { ready: true, score: 92, missing: [] }
      }
    },
    {
      sku: 'GMK-RGB-W001',
      productName: 'Gaming Mechanical Keyboard RGB',
      overallScore: 45,
      scores: {
        completeness: 40,
        seo: 35,
        images: 50,
        content: 60,
        marketplaceReadiness: 40
      },
      issues: [
        'Title too short (not optimized)',
        'Only 1 image (need minimum 5)',
        'Missing bullet points',
        'No backend keywords',
        'Missing product dimensions',
        'No brand registry information'
      ],
      improvements: [
        'Optimize title with keywords',
        'Add 4+ more high-quality images',
        'Write compelling bullet points',
        'Add backend search terms',
        'Complete all technical specs'
      ],
      marketplaces: {
        amazon: { ready: false, score: 40, missing: ['Images', 'Keywords', 'Dimensions'] },
        walmart: { ready: false, score: 35, missing: ['Images', 'Enhanced Content', 'Specs'] },
        ebay: { ready: false, score: 50, missing: ['Images', 'Description'] }
      }
    }
  ]);

  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedMarketplace, setSelectedMarketplace] = useState('all');
  const [scoreFilter, setScoreFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  // Filter products
  const filteredProducts = products.filter(product => {
    if (scoreFilter === 'high' && product.overallScore < 80) return false;
    if (scoreFilter === 'medium' && (product.overallScore < 50 || product.overallScore >= 80)) return false;
    if (scoreFilter === 'low' && product.overallScore >= 50) return false;
    return true;
  });

  // Get score color
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Get score background
  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 50) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  // Overall statistics
  const averageScore = products.reduce((sum, p) => sum + p.overallScore, 0) / products.length;
  const excellentProducts = products.filter(p => p.overallScore >= 80).length;
  const needsWorkProducts = products.filter(p => p.overallScore < 50).length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl">Data Quality Scoring</h1>
                <p className="text-sm text-muted-foreground">
                  Product excellence analysis and marketplace readiness
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Average Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className={`text-3xl ${getScoreColor(averageScore)}`}>
                  {Math.round(averageScore)}
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">out of 100</p>
                </div>
              </div>
              <Progress value={averageScore} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Excellent (80+)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl text-green-600">{excellentProducts}</div>
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {Math.round((excellentProducts / products.length) * 100)}% of products
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Needs Work (&lt;50)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl text-red-600">{needsWorkProducts}</div>
                <AlertCircle className="h-8 w-8 text-red-600" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {Math.round((needsWorkProducts / products.length) * 100)}% of products
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Total Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl">{products.length}</div>
                <Target className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Being scored
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <Label className="text-sm mb-2">Score Range</Label>
                <div className="flex items-center gap-2">
                  <Button
                    variant={scoreFilter === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setScoreFilter('all')}
                  >
                    All Products
                  </Button>
                  <Button
                    variant={scoreFilter === 'high' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setScoreFilter('high')}
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4 text-green-600" />
                    Excellent (80+)
                  </Button>
                  <Button
                    variant={scoreFilter === 'medium' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setScoreFilter('medium')}
                  >
                    <AlertCircle className="mr-2 h-4 w-4 text-yellow-600" />
                    Good (50-79)
                  </Button>
                  <Button
                    variant={scoreFilter === 'low' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setScoreFilter('low')}
                  >
                    <XCircle className="mr-2 h-4 w-4 text-red-600" />
                    Needs Work (&lt;50)
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Product Scores */}
        <div className="space-y-4">
          {filteredProducts.map(product => (
            <Card key={product.sku}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <CardTitle>{product.productName}</CardTitle>
                      <Badge variant="outline">{product.sku}</Badge>
                    </div>
                    <CardDescription className="mt-1">
                      Overall quality score and marketplace readiness
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className={`text-4xl ${getScoreColor(product.overallScore)}`}>
                      {product.overallScore}
                    </div>
                    <p className="text-xs text-muted-foreground">Overall Score</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="scores">
                  <TabsList className="mb-4">
                    <TabsTrigger value="scores">Quality Scores</TabsTrigger>
                    <TabsTrigger value="marketplaces">Marketplace Readiness</TabsTrigger>
                    <TabsTrigger value="actions">Action Items</TabsTrigger>
                  </TabsList>

                  <TabsContent value="scores" className="space-y-4">
                    {/* Completeness */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          <span className="text-sm">Data Completeness</span>
                        </div>
                        <span className={`text-sm ${getScoreColor(product.scores.completeness)}`}>
                          {product.scores.completeness}/100
                        </span>
                      </div>
                      <Progress value={product.scores.completeness} />
                      <p className="text-xs text-muted-foreground mt-1">
                        {product.scores.completeness}% of required fields filled
                      </p>
                    </div>

                    {/* SEO */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Search className="h-4 w-4" />
                          <span className="text-sm">SEO Optimization</span>
                        </div>
                        <span className={`text-sm ${getScoreColor(product.scores.seo)}`}>
                          {product.scores.seo}/100
                        </span>
                      </div>
                      <Progress value={product.scores.seo} />
                      <p className="text-xs text-muted-foreground mt-1">
                        Keyword density and optimization quality
                      </p>
                    </div>

                    {/* Images */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Image className="h-4 w-4" />
                          <span className="text-sm">Image Quality</span>
                        </div>
                        <span className={`text-sm ${getScoreColor(product.scores.images)}`}>
                          {product.scores.images}/100
                        </span>
                      </div>
                      <Progress value={product.scores.images} />
                      <p className="text-xs text-muted-foreground mt-1">
                        Image count, resolution, and variety
                      </p>
                    </div>

                    {/* Content */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4" />
                          <span className="text-sm">Content Quality</span>
                        </div>
                        <span className={`text-sm ${getScoreColor(product.scores.content)}`}>
                          {product.scores.content}/100
                        </span>
                      </div>
                      <Progress value={product.scores.content} />
                      <p className="text-xs text-muted-foreground mt-1">
                        Description, bullets, and A+ content
                      </p>
                    </div>

                    {/* Marketplace Readiness */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4" />
                          <span className="text-sm">Marketplace Readiness</span>
                        </div>
                        <span className={`text-sm ${getScoreColor(product.scores.marketplaceReadiness)}`}>
                          {product.scores.marketplaceReadiness}/100
                        </span>
                      </div>
                      <Progress value={product.scores.marketplaceReadiness} />
                      <p className="text-xs text-muted-foreground mt-1">
                        Ready for publish across marketplaces
                      </p>
                    </div>
                  </TabsContent>

                  <TabsContent value="marketplaces">
                    <div className="grid grid-cols-3 gap-4">
                      {/* Amazon */}
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm flex items-center justify-between">
                            Amazon
                            {product.marketplaces.amazon.ready ? (
                              <CheckCircle2 className="h-4 w-4 text-green-600" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-600" />
                            )}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className={`text-2xl mb-2 ${getScoreColor(product.marketplaces.amazon.score)}`}>
                            {product.marketplaces.amazon.score}%
                          </div>
                          <Progress value={product.marketplaces.amazon.score} className="mb-3" />
                          {product.marketplaces.amazon.missing.length > 0 ? (
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Missing:</p>
                              {product.marketplaces.amazon.missing.map(item => (
                                <Badge key={item} variant="destructive" className="text-xs mr-1 mb-1">
                                  {item}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              <CheckCircle2 className="mr-1 h-3 w-3" />
                              Ready to publish
                            </Badge>
                          )}
                        </CardContent>
                      </Card>

                      {/* Walmart */}
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm flex items-center justify-between">
                            Walmart
                            {product.marketplaces.walmart.ready ? (
                              <CheckCircle2 className="h-4 w-4 text-green-600" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-600" />
                            )}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className={`text-2xl mb-2 ${getScoreColor(product.marketplaces.walmart.score)}`}>
                            {product.marketplaces.walmart.score}%
                          </div>
                          <Progress value={product.marketplaces.walmart.score} className="mb-3" />
                          {product.marketplaces.walmart.missing.length > 0 ? (
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Missing:</p>
                              {product.marketplaces.walmart.missing.map(item => (
                                <Badge key={item} variant="destructive" className="text-xs mr-1 mb-1">
                                  {item}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              <CheckCircle2 className="mr-1 h-3 w-3" />
                              Ready to publish
                            </Badge>
                          )}
                        </CardContent>
                      </Card>

                      {/* eBay */}
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm flex items-center justify-between">
                            eBay
                            {product.marketplaces.ebay.ready ? (
                              <CheckCircle2 className="h-4 w-4 text-green-600" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-600" />
                            )}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className={`text-2xl mb-2 ${getScoreColor(product.marketplaces.ebay.score)}`}>
                            {product.marketplaces.ebay.score}%
                          </div>
                          <Progress value={product.marketplaces.ebay.score} className="mb-3" />
                          {product.marketplaces.ebay.missing.length > 0 ? (
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Missing:</p>
                              {product.marketplaces.ebay.missing.map(item => (
                                <Badge key={item} variant="destructive" className="text-xs mr-1 mb-1">
                                  {item}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              <CheckCircle2 className="mr-1 h-3 w-3" />
                              Ready to publish
                            </Badge>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="actions">
                    <div className="space-y-4">
                      {product.issues.length > 0 && (
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <AlertTriangle className="h-5 w-5 text-red-600" />
                            <h4 className="text-sm">Critical Issues</h4>
                          </div>
                          <div className="space-y-2">
                            {product.issues.map((issue, index) => (
                              <div key={index} className="flex items-start gap-2 p-3 bg-red-50 rounded-lg">
                                <XCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                                <p className="text-sm">{issue}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {product.improvements.length > 0 && (
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <Sparkles className="h-5 w-5 text-blue-600" />
                            <h4 className="text-sm">Recommended Improvements</h4>
                          </div>
                          <div className="space-y-2">
                            {product.improvements.map((improvement, index) => (
                              <div key={index} className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
                                <TrendingUp className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                <p className="text-sm">{improvement}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {product.issues.length === 0 && product.improvements.length === 0 && (
                        <div className="text-center py-8">
                          <Award className="h-12 w-12 mx-auto mb-4 text-green-600" />
                          <h4 className="text-sm mb-2">Excellent Quality!</h4>
                          <p className="text-sm text-muted-foreground">
                            This product meets all quality standards and is ready for all marketplaces.
                          </p>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="mt-6 flex items-center gap-2">
                  <Button 
                    variant="outline"
                    onClick={() => onEditProduct?.(product.sku)}
                  >
                    Edit Product
                  </Button>
                  <Button variant="outline">
                    <Sparkles className="mr-2 h-4 w-4" />
                    AI Auto-Optimize
                  </Button>
                  {product.overallScore >= 80 && (
                    <Button>
                      Publish to Marketplaces
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
