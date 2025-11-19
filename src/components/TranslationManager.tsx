import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ModuleHeader } from './ModuleHeader';
import { 
  Globe, 
  Languages,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Eye,
  Edit,
  Plus,
  Download,
  Upload,
  BookOpen,
  Sparkles
} from 'lucide-react';
import { 
  SUPPORTED_LANGUAGES,
  getMarketplaceLanguage,
  getMarketplaceCharacterLimits,
  validateTranslation
} from '../utils/translationUtils';

type PageType = 'inventory' | 'account' | 'po-generator' | 'brand-management' | 'wms' | 'analytics' | 'erp' | 'admin' | 'brand-onboarding' | 'brand-kpi' | 'advanced-reporting' | 'warehouse-allocation' | 'aplus-content' | 'prep-notes' | 'order-management' | 'marketplace-connections' | 'contract-management' | 'stock-transfers' | 'currency-manager' | 'logistics-tracking' | 'document-center' | 'crm' | 'translation-manager';

interface TranslationManagerProps {
  onBack: () => void;
  onNavigate: (page: PageType) => void;
}

interface ProductListing {
  id: string;
  sku: string;
  productName: string;
  marketplace: string;
  baseLanguage: string;
  translations: {
    [languageCode: string]: {
      title: string;
      bulletPoints: string[];
      description: string;
      quality: number;
      status: 'pending' | 'auto' | 'manual' | 'verified';
      lastUpdated: string;
    };
  };
}

interface GlossaryTerm {
  id: string;
  term: string;
  doNotTranslate: boolean;
  translations: Record<string, string>;
  notes: string;
}

export default function TranslationManager({ onBack, onNavigate }: TranslationManagerProps) {
  const [selectedListing, setSelectedListing] = useState<ProductListing | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [showGlossaryDialog, setShowGlossaryDialog] = useState(false);

  // Mock listing data
  const mockListings: ProductListing[] = [
    {
      id: '1',
      sku: 'PROD-001',
      productName: 'Premium Wireless Headphones',
      marketplace: 'Amazon DE',
      baseLanguage: 'en',
      translations: {
        de: {
          title: 'Premium Kabellose Kopfhörer - Noise Cancelling',
          bulletPoints: [
            'Aktive Geräuschunterdrückung für glasklaren Sound',
            '30 Stunden Akkulaufzeit',
            'Bequemer Over-Ear-Design'
          ],
          description: 'Erleben Sie erstklassigen Sound mit unseren Premium Wireless Kopfhörern...',
          quality: 0.95,
          status: 'verified',
          lastUpdated: '2025-10-05'
        },
        fr: {
          title: 'Écouteurs Sans Fil Premium - Réduction de Bruit',
          bulletPoints: [
            'Réduction active du bruit pour un son cristallin',
            '30 heures d\'autonomie',
            'Design supra-auriculaire confortable'
          ],
          description: 'Découvrez un son de qualité supérieure avec nos écouteurs sans fil premium...',
          quality: 0.92,
          status: 'auto',
          lastUpdated: '2025-10-06'
        }
      }
    },
    {
      id: '2',
      sku: 'PROD-003',
      productName: 'Portable Charger 20000mAh',
      marketplace: 'Shopee Singapore',
      baseLanguage: 'en',
      translations: {
        zh: {
          title: '便携式充电宝 20000mAh - 快速充电',
          bulletPoints: [
            '20000mAh大容量电池',
            '支持快速充电技术',
            '轻巧便携设计'
          ],
          description: '这款20000mAh便携式充电宝为您的设备提供可靠的电源...',
          quality: 0.88,
          status: 'auto',
          lastUpdated: '2025-10-07'
        },
        ms: {
          title: 'Pengecas Mudah Alih 20000mAh - Pengecasan Pantas',
          bulletPoints: [
            'Bateri berkapasiti tinggi 20000mAh',
            'Menyokong teknologi pengecasan pantas',
            'Reka bentuk mudah alih dan ringan'
          ],
          description: 'Pengecas mudah alih 20000mAh ini menyediakan kuasa yang boleh dipercayai...',
          quality: 0.90,
          status: 'verified',
          lastUpdated: '2025-10-06'
        }
      }
    }
  ];

  const mockGlossary: GlossaryTerm[] = [
    {
      id: '1',
      term: 'Epic Global',
      doNotTranslate: true,
      translations: {},
      notes: 'Brand name - never translate'
    },
    {
      id: '2',
      term: 'Premium',
      doNotTranslate: false,
      translations: {
        de: 'Premium',
        fr: 'Premium',
        es: 'Premium',
        zh: '高级',
        ja: 'プレミアム'
      },
      notes: 'Quality indicator'
    },
    {
      id: '3',
      term: 'Noise Cancelling',
      doNotTranslate: false,
      translations: {
        de: 'Geräuschunterdrückung',
        fr: 'Réduction de bruit',
        es: 'Cancelación de ruido',
        zh: '降噪',
        ja: 'ノイズキャンセリング'
      },
      notes: 'Technical feature'
    }
  ];

  const [listings, setListings] = useState<ProductListing[]>(mockListings);
  const [glossary, setGlossary] = useState<GlossaryTerm[]>(mockGlossary);

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      auto: 'bg-blue-100 text-blue-800',
      manual: 'bg-purple-100 text-purple-800',
      verified: 'bg-green-100 text-green-800',
    };
    return (
      <Badge variant="outline" className={colors[status] || ''}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getQualityBadge = (quality: number) => {
    if (quality >= 0.9) {
      return <Badge className="bg-green-100 text-green-800">Excellent ({(quality * 100).toFixed(0)}%)</Badge>;
    } else if (quality >= 0.8) {
      return <Badge className="bg-yellow-100 text-yellow-800">Good ({(quality * 100).toFixed(0)}%)</Badge>;
    } else {
      return <Badge className="bg-red-100 text-red-800">Needs Review ({(quality * 100).toFixed(0)}%)</Badge>;
    }
  };

  const totalListings = listings.length;
  const totalTranslations = listings.reduce((sum, l) => sum + Object.keys(l.translations).length, 0);
  const verifiedTranslations = listings.reduce((sum, l) => {
    return sum + Object.values(l.translations).filter(t => t.status === 'verified').length;
  }, 0);
  const supportedLanguages = SUPPORTED_LANGUAGES.length;

  return (
    <div className="min-h-screen bg-background">
      <ModuleHeader 
        title="Translation Manager" 
        onBack={onBack}
        onNavigate={onNavigate}
        actions={
          <>
            <Button variant="outline" className="gap-2" onClick={() => setShowGlossaryDialog(true)}>
              <BookOpen className="h-4 w-4" />
              Manage Glossary
            </Button>
            <Button className="gap-2">
              <Sparkles className="h-4 w-4" />
              Auto-Translate Selected
            </Button>
          </>
        }
      />
      
      <div className="p-6 space-y-6 max-w-[1600px] mx-auto h-full overflow-y-auto">
        <div className="mb-2">
          <p className="text-gray-600">Multi-language listing management and localization</p>
        </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Listings</CardDescription>
            <CardTitle className="text-3xl">{totalListings}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Globe className="h-4 w-4" />
              <span>Multi-language ready</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Active Translations</CardDescription>
            <CardTitle className="text-3xl">{totalTranslations}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-blue-600">
              <Languages className="h-4 w-4" />
              <span>Across all listings</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Verified Translations</CardDescription>
            <CardTitle className="text-3xl">{verifiedTranslations}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle2 className="h-4 w-4" />
              <span>Human verified</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Supported Languages</CardDescription>
            <CardTitle className="text-3xl">{supportedLanguages}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-purple-600">
              <Globe className="h-4 w-4" />
              <span>Global coverage</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Info Alert */}
      <Alert>
        <Languages className="h-4 w-4" />
        <AlertDescription>
          <strong>Translation Best Practices:</strong> Auto-translations provide a quick start, but always verify
          technical terms and brand messaging. Use the glossary to ensure consistent translation of key terms.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="listings" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="listings">Product Listings</TabsTrigger>
          <TabsTrigger value="languages">Supported Languages</TabsTrigger>
          <TabsTrigger value="glossary">Translation Glossary</TabsTrigger>
        </TabsList>

        {/* Listings Tab */}
        <TabsContent value="listings">
          <Card>
            <CardHeader>
              <CardTitle>Translated Product Listings</CardTitle>
              <CardDescription>
                Manage translations for all marketplace listings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Marketplace</TableHead>
                    <TableHead>Base Language</TableHead>
                    <TableHead>Translations</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {listings.map((listing) => (
                    <TableRow key={listing.id}>
                      <TableCell>
                        <code className="text-sm">{listing.sku}</code>
                      </TableCell>
                      <TableCell>{listing.productName}</TableCell>
                      <TableCell>{listing.marketplace}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {SUPPORTED_LANGUAGES.find(l => l.code === listing.baseLanguage)?.name || listing.baseLanguage}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2 flex-wrap">
                          {Object.entries(listing.translations).map(([lang, translation]) => (
                            <div key={lang} className="flex items-center gap-1">
                              <Badge variant="outline" className="text-xs">
                                {lang.toUpperCase()}
                              </Badge>
                              {translation.status === 'verified' && (
                                <CheckCircle2 className="h-3 w-3 text-green-600" />
                              )}
                            </div>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => setSelectedListing(listing)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Translation Management: {listing.productName}</DialogTitle>
                              <DialogDescription>
                                View and edit translations for all languages
                              </DialogDescription>
                            </DialogHeader>
                            
                            <div className="space-y-6">
                              {Object.entries(listing.translations).map(([langCode, translation]) => {
                                const language = SUPPORTED_LANGUAGES.find(l => l.code === langCode);
                                const limits = getMarketplaceCharacterLimits(listing.marketplace);
                                
                                return (
                                  <div key={langCode} className="border rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-4">
                                      <div className="flex items-center gap-3">
                                        <h3 className="font-medium">
                                          {language?.name} ({language?.nativeName})
                                        </h3>
                                        {getStatusBadge(translation.status)}
                                        {getQualityBadge(translation.quality)}
                                      </div>
                                      <div className="flex gap-2">
                                        <Button variant="outline" size="sm" className="gap-2">
                                          <Sparkles className="h-3 w-3" />
                                          Re-translate
                                        </Button>
                                        <Button variant="outline" size="sm" className="gap-2">
                                          <Edit className="h-3 w-3" />
                                          Edit
                                        </Button>
                                      </div>
                                    </div>

                                    <div className="space-y-4">
                                      <div>
                                        <Label>Title ({translation.title.length}/{limits.title})</Label>
                                        <Input value={translation.title} readOnly />
                                        {translation.title.length > limits.title && (
                                          <p className="text-sm text-red-600 mt-1">
                                            <AlertTriangle className="h-3 w-3 inline mr-1" />
                                            Exceeds character limit
                                          </p>
                                        )}
                                      </div>

                                      <div>
                                        <Label>Bullet Points</Label>
                                        <div className="space-y-2">
                                          {translation.bulletPoints.map((bullet, idx) => (
                                            <div key={idx}>
                                              <Textarea value={bullet} readOnly rows={2} />
                                              <p className="text-sm text-gray-600 mt-1">
                                                {bullet.length}/{limits.bulletPoints} characters
                                              </p>
                                            </div>
                                          ))}
                                        </div>
                                      </div>

                                      <div>
                                        <Label>Description ({translation.description.length}/{limits.description})</Label>
                                        <Textarea value={translation.description} readOnly rows={4} />
                                      </div>

                                      <div className="text-sm text-gray-600">
                                        Last updated: {translation.lastUpdated}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}

                              <div className="border-t pt-4">
                                <Button className="w-full gap-2">
                                  <Plus className="h-4 w-4" />
                                  Add New Language
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Languages Tab */}
        <TabsContent value="languages">
          <Card>
            <CardHeader>
              <CardTitle>Supported Languages ({SUPPORTED_LANGUAGES.length})</CardTitle>
              <CardDescription>
                All languages available for translation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {SUPPORTED_LANGUAGES.map((language) => (
                  <div key={language.code} className="p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p>{language.name}</p>
                        <p className="text-sm text-gray-600">{language.nativeName}</p>
                      </div>
                      <Badge variant="outline">{language.code.toUpperCase()}</Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Globe className="h-3 w-3" />
                      <span>Direction: {language.direction.toUpperCase()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Glossary Tab */}
        <TabsContent value="glossary">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Translation Glossary</CardTitle>
                  <CardDescription>
                    Manage brand-specific terms and consistent translations
                  </CardDescription>
                </div>
                <Button variant="outline" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Term
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Term</TableHead>
                    <TableHead>Do Not Translate</TableHead>
                    <TableHead>Translations Available</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {glossary.map((term) => (
                    <TableRow key={term.id}>
                      <TableCell>{term.term}</TableCell>
                      <TableCell>
                        {term.doNotTranslate ? (
                          <Badge className="bg-red-100 text-red-800">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Do Not Translate
                          </Badge>
                        ) : (
                          <Badge className="bg-green-100 text-green-800">
                            <Languages className="h-3 w-3 mr-1" />
                            Translate
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {Object.keys(term.translations).length} languages
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">{term.notes}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>

      {/* Glossary Dialog */}
      <Dialog open={showGlossaryDialog} onOpenChange={setShowGlossaryDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Glossary Term</DialogTitle>
            <DialogDescription>
              Define a term for consistent translation across all listings
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Term (English)</Label>
              <Input placeholder="e.g., Premium, Wireless, Brand Name" />
            </div>
            
            <div className="flex items-center gap-2 p-4 border rounded-lg">
              <input type="checkbox" className="h-4 w-4" />
              <div>
                <Label>Do Not Translate</Label>
                <p className="text-sm text-gray-600">
                  Check this if the term should never be translated (e.g., brand names)
                </p>
              </div>
            </div>

            <div>
              <Label>Add Translations</Label>
              <div className="space-y-2 mt-2">
                <div className="grid grid-cols-3 gap-2">
                  <Input placeholder="Language code" value="de" readOnly />
                  <Input placeholder="German" className="col-span-2" />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Input placeholder="Language code" value="fr" readOnly />
                  <Input placeholder="French" className="col-span-2" />
                </div>
                <Button variant="outline" size="sm" className="w-full gap-2">
                  <Plus className="h-4 w-4" />
                  Add Language
                </Button>
              </div>
            </div>

            <div>
              <Label>Notes</Label>
              <Textarea placeholder="Usage notes or context for translators" />
            </div>

            <div className="flex gap-2">
              <Button className="flex-1">Add to Glossary</Button>
              <Button variant="outline" onClick={() => setShowGlossaryDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
