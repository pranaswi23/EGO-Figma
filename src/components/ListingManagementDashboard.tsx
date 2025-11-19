import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  Globe, Sparkles, Edit, Eye, Search, Filter, Plus, Download,
  CheckCircle, XCircle, Clock, AlertTriangle, BarChart3, ArrowLeft, Home
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import AIListingGenerator from './AIListingGenerator';
import BulkListingEditor from './BulkListingEditor';
import EnhancedMarketplaceListingEditor from './EnhancedMarketplaceListingEditor';

interface ListingManagementDashboardProps {
  brandId?: string;
  onBack?: () => void;
}

export default function ListingManagementDashboard({ brandId, onBack }: ListingManagementDashboardProps) {
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  const [showBulkEditor, setShowBulkEditor] = useState(false);
  const [showListingEditor, setShowListingEditor] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [stats, setStats] = useState({
    totalListings: 0,
    published: 0,
    draft: 0,
    error: 0,
    pending: 0,
    marketplaces: 0,
    languages: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [availableProducts, setAvailableProducts] = useState<any[]>([]);

  // Fetch real data from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch stats
        const statsResponse = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/listings/stats/overview`,
          {
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`
            }
          }
        );
        
        if (statsResponse.ok) {
          const statsData = await statsResponse.json();
          if (statsData.success) {
            setStats(statsData.stats);
          }
        }

        // Fetch available products
        const productsResponse = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/products/available`,
          {
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`
            }
          }
        );
        
        if (productsResponse.ok) {
          const productsData = await productsResponse.json();
          if (productsData.success) {
            setAvailableProducts(productsData.products);
          }
        }

      } catch (error) {
        console.error('Error fetching listing data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [brandId]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-start gap-4">
          {onBack && (
            <Button 
              variant="outline" 
              size="icon"
              onClick={onBack}
              className="mt-1"
              title="Back to Home"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          <div>
            <h1 className="text-3xl flex items-center gap-2">
              <Globe className="h-8 w-8" />
              Listing Management
            </h1>
            <p className="text-muted-foreground">
              AI-powered listing creation and multi-marketplace management
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {onBack && (
            <Button variant="outline" onClick={onBack}>
              <Home className="h-4 w-4 mr-2" />
              Home
            </Button>
          )}
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button variant="outline">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl mb-2">{stats.totalListings}</div>
              <p className="text-sm text-muted-foreground">Total Listings</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <div className="text-2xl">{stats.published}</div>
              <p className="text-sm text-muted-foreground">Published</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <Edit className="h-8 w-8 text-blue-500 mx-auto mb-2" />
              <div className="text-2xl">{stats.draft}</div>
              <p className="text-sm text-muted-foreground">Drafts</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <XCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
              <div className="text-2xl">{stats.error}</div>
              <p className="text-sm text-muted-foreground">Errors</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <Globe className="h-8 w-8 text-purple-500 mx-auto mb-2" />
              <div className="text-2xl">{stats.marketplaces}</div>
              <p className="text-sm text-muted-foreground">Marketplaces</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Create and manage listings efficiently</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <Button
              className="h-24 flex-col gap-2"
              onClick={() => {
                if (availableProducts.length > 0) {
                  // Use first product as example or show picker
                  setSelectedProduct(availableProducts[0]);
                  setShowAIGenerator(true);
                } else {
                  toast.error('No products available. Please create products first.');
                }
              }}
              disabled={loading || availableProducts.length === 0}
            >
              <Sparkles className="h-8 w-8" />
              <span>AI Generate Listings</span>
              <span className="text-xs opacity-80">
                {availableProducts.length > 0 
                  ? 'Create optimized listings with AI' 
                  : 'No products available'}
              </span>
            </Button>
            <Button
              className="h-24 flex-col gap-2"
              variant="outline"
              onClick={() => setShowBulkEditor(true)}
            >
              <Edit className="h-8 w-8" />
              <span>Bulk Edit Listings</span>
              <span className="text-xs opacity-80">Edit multiple listings at once</span>
            </Button>
            <Button
              className="h-24 flex-col gap-2"
              variant="outline"
              onClick={() => {
                if (availableProducts.length > 0) {
                  setSelectedProduct(availableProducts[0]);
                  setShowListingEditor(true);
                } else {
                  toast.error('No products available. Please create products first.');
                }
              }}
              disabled={loading || availableProducts.length === 0}
            >
              <Globe className="h-8 w-8" />
              <span>Multi-Level Editor</span>
              <span className="text-xs opacity-80">
                {availableProducts.length > 0 
                  ? 'Edit global, regional & marketplace' 
                  : 'No products available'}
              </span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="published">Published ({stats.published})</TabsTrigger>
          <TabsTrigger value="drafts">Drafts ({stats.draft})</TabsTrigger>
          <TabsTrigger value="errors">Errors ({stats.error})</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between border-b pb-4 last:border-0">
                    <div className="flex items-center gap-3">
                      {activity.type === 'published' && <CheckCircle className="h-5 w-5 text-green-500" />}
                      {activity.type === 'ai_generated' && <Sparkles className="h-5 w-5 text-purple-500" />}
                      {activity.type === 'bulk_edit' && <Edit className="h-5 w-5 text-blue-500" />}
                      {activity.type === 'error' && <XCircle className="h-5 w-5 text-red-500" />}
                      <div>
                        <p className="text-sm">{activity.product}</p>
                        <p className="text-xs text-muted-foreground">{activity.marketplace}</p>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">{activity.time}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Coverage by Marketplace */}
          <Card>
            <CardHeader>
              <CardTitle>Marketplace Coverage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { marketplace: 'Amazon US', listings: 342, languages: ['en'], coverage: 95 },
                  { marketplace: 'Amazon UK', listings: 298, languages: ['en'], coverage: 89 },
                  { marketplace: 'Amazon DE', listings: 276, languages: ['de', 'en'], coverage: 82 },
                  { marketplace: 'Walmart US', listings: 156, languages: ['en'], coverage: 45 },
                  { marketplace: 'eBay US', listings: 89, languages: ['en'], coverage: 26 },
                ].map((mp, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="w-32">
                      <p className="text-sm">{mp.marketplace}</p>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-secondary rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full"
                            style={{ width: `${mp.coverage}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground w-12 text-right">
                          {mp.coverage}%
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Badge variant="outline" className="text-xs">
                        {mp.listings} listings
                      </Badge>
                      {mp.languages.map(lang => (
                        <Badge key={lang} variant="secondary" className="text-xs">
                          {lang.toUpperCase()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="published">
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">
                {stats.published} published listings across {stats.marketplaces} marketplaces
              </p>
              <div className="flex justify-center gap-2 mt-4">
                <Button variant="outline">View All</Button>
                <Button variant="outline">Filter</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="drafts">
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">
                {stats.draft} draft listings ready to publish
              </p>
              <div className="flex justify-center gap-2 mt-4">
                <Button>Review Drafts</Button>
                <Button variant="outline">Bulk Publish</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="errors">
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">
                {stats.error} listings need attention
              </p>
              <div className="flex justify-center gap-2 mt-4">
                <Button variant="destructive">Fix Errors</Button>
                <Button variant="outline">View Details</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between border-b pb-4 last:border-0">
                    <div className="flex items-center gap-3">
                      {activity.type === 'published' && <CheckCircle className="h-5 w-5 text-green-500" />}
                      {activity.type === 'ai_generated' && <Sparkles className="h-5 w-5 text-purple-500" />}
                      {activity.type === 'bulk_edit' && <Edit className="h-5 w-5 text-blue-500" />}
                      {activity.type === 'error' && <XCircle className="h-5 w-5 text-red-500" />}
                      <div>
                        <p className="text-sm">{activity.product}</p>
                        <p className="text-xs text-muted-foreground">{activity.marketplace}</p>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">{activity.time}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* AI Generator Dialog */}
      {showAIGenerator && selectedProduct && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 overflow-y-auto">
          <div className="container mx-auto py-8">
            <Card className="max-w-6xl mx-auto">
              <CardHeader>
                <Button
                  variant="ghost"
                  className="absolute right-4 top-4"
                  onClick={() => setShowAIGenerator(false)}
                >
                  Close
                </Button>
              </CardHeader>
              <CardContent>
                <AIListingGenerator
                  productId={selectedProduct.globalSKU}
                  productData={selectedProduct}
                  onSave={(listings) => {
                    console.log('Saved listings:', listings);
                    setShowAIGenerator(false);
                  }}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Listing Editor Dialog */}
      {selectedProduct && (
        <EnhancedMarketplaceListingEditor
          open={showListingEditor}
          onOpenChange={setShowListingEditor}
          globalSKU={selectedProduct.globalSKU}
          productData={selectedProduct}
          onSave={(regional, marketplace) => {
            console.log('Saved regional:', regional);
            console.log('Saved marketplace:', marketplace);
          }}
        />
      )}
    </div>
  );
}
