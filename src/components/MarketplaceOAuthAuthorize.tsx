import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { CheckCircle, Building2, Shield, AlertCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface MarketplaceOAuthAuthorizeProps {
  marketplace: 'Amazon' | 'eBay' | 'Walmart' | 'Shopify';
  onCancel: () => void;
}

interface Organization {
  id: string;
  name: string;
  subscriptionPlan: string;
  settings: {
    allowMultipleMarketplaces: boolean;
  };
}

/**
 * Organization-Aware OAuth Authorization Screen
 * 
 * Similar to Resend's OAuth flow, this component:
 * 1. Shows which permissions are being requested
 * 2. Allows user to select which organization to grant access to
 * 3. Initiates OAuth flow with organization context in the state parameter
 */
export default function MarketplaceOAuthAuthorize({ marketplace, onCancel }: MarketplaceOAuthAuthorizeProps) {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [selectedOrg, setSelectedOrg] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Define permissions/scopes for each marketplace
  const marketplacePermissions: Record<string, { name: string; scopes: string[] }> = {
    Amazon: {
      name: 'Amazon Seller Central',
      scopes: [
        'Read and Write access to inventory management and product listings',
        'Read and Write access to orders, fulfillment, and shipping',
        'Read access to seller metrics, reports, and analytics',
        'Read and Write access to pricing and promotions'
      ]
    },
    eBay: {
      name: 'eBay Seller Hub',
      scopes: [
        'Read and Write access to inventory and listings',
        'Read and Write access to orders and fulfillment',
        'Read access to seller account information',
        'Read and Write access to marketing and promotions'
      ]
    },
    Walmart: {
      name: 'Walmart Marketplace',
      scopes: [
        'Read and Write access to items and inventory',
        'Read and Write access to orders and returns',
        'Read access to reports and analytics',
        'Read and Write access to pricing and promotions'
      ]
    },
    Shopify: {
      name: 'Shopify Store',
      scopes: [
        'Read and Write access to products and inventory',
        'Read and Write access to orders and fulfillment',
        'Read access to analytics and reports',
        'Read access to customer information'
      ]
    }
  };

  useEffect(() => {
    loadOrganizations();
  }, []);

  const loadOrganizations = async () => {
    try {
      // For now, load the default organization
      // In production, this would fetch all organizations the user has access to
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/organizations/org_epicglobal_main`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setOrganizations([data.organization]);
        setSelectedOrg(data.organization.id);
      }
    } catch (error) {
      console.error('Error loading organizations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthorize = () => {
    if (!selectedOrg) {
      alert('Please select an organization');
      return;
    }

    // Generate state parameter with organization context
    // Format: "marketplace_organizationId_timestamp"
    const state = `${marketplace}_${selectedOrg}_${Date.now()}`;
    
    // Build OAuth URL based on marketplace
    const oauthUrls: Record<string, string> = {
      Amazon: buildAmazonOAuthUrl(state),
      eBay: `https://auth.ebay.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&response_type=code&redirect_uri=YOUR_REDIRECT_URI&scope=https://api.ebay.com/oauth/api_scope&state=${state}`,
      Walmart: `https://marketplace.walmartapis.com/v3/oauth/authorize?client_id=YOUR_CLIENT_ID&redirect_uri=YOUR_REDIRECT_URI&state=${state}`,
      Shopify: `https://YOUR_STORE.myshopify.com/admin/oauth/authorize?client_id=YOUR_CLIENT_ID&scope=read_products,write_products&redirect_uri=YOUR_REDIRECT_URI&state=${state}`
    };

    const oauthUrl = oauthUrls[marketplace];
    
    console.log('🚀 Initiating OAuth flow:', {
      marketplace,
      organization: selectedOrg,
      state,
      url: oauthUrl
    });

    // Redirect to OAuth authorization page
    window.location.href = oauthUrl;
  };

  const buildAmazonOAuthUrl = (state: string): string => {
    // Amazon SP-API OAuth URL
    const params = new URLSearchParams({
      application_id: 'amzn1.sp.solution.YOUR_APP_ID', // Replace with your Amazon app ID
      state: state,
      version: 'beta'
    });

    return `https://sellercentral.amazon.com/apps/authorize/consent?${params.toString()}`;
  };

  const config = marketplacePermissions[marketplace];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card>
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl">Authorize API access for {marketplace}</CardTitle>
          <CardDescription>
            Epic Global is requesting API access to connect your {marketplace} account
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Marketplace Info */}
          <div className="flex items-start gap-4 p-4 bg-muted rounded-lg">
            <div className="p-3 bg-background rounded-lg border">
              <Shield className="h-8 w-8" />
            </div>
            <div className="flex-1">
              <p className="font-medium">
                Epic Global (epicglobal.com) is requesting API access to an organization.
              </p>
            </div>
          </div>

          {/* Permissions */}
          <div className="space-y-3">
            <h3 className="font-medium">Permissions</h3>
            <p className="text-sm text-muted-foreground">
              The following scopes will apply for the <strong>selected organization and all of its data</strong>.
            </p>
            <div className="space-y-2">
              {config.scopes.map((scope, index) => (
                <div key={index} className="flex items-start gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>{scope}</span>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Organization Selection */}
          <div className="space-y-3">
            <h3 className="font-medium">Select an organization to grant API access to:</h3>
            {organizations.length === 0 ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  No organizations found. Please create an organization first.
                </AlertDescription>
              </Alert>
            ) : (
              <Select value={selectedOrg} onValueChange={setSelectedOrg}>
                <SelectTrigger>
                  <SelectValue placeholder="Select organization" />
                </SelectTrigger>
                <SelectContent>
                  {organizations.map((org) => (
                    <SelectItem key={org.id} value={org.id}>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4" />
                        <span>{org.name}</span>
                        <Badge variant="outline" className="ml-2">
                          {org.subscriptionPlan}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            
            {selectedOrg && !organizations.find(o => o.id === selectedOrg)?.settings.allowMultipleMarketplaces && marketplace !== 'Amazon' && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Your current plan only allows one marketplace connection. Upgrade to connect multiple marketplaces.
                </AlertDescription>
              </Alert>
            )}
          </div>

          <Separator />

          {/* Security Notice */}
          <Alert className="bg-blue-50 border-blue-200">
            <Shield className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800 text-sm">
              <strong>Data Isolation:</strong> This connection will only have access to {organizations.find(o => o.id === selectedOrg)?.name || 'the selected organization'}'s data. 
              Other organizations in Epic Global will not be accessible.
            </AlertDescription>
          </Alert>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onCancel} className="flex-1">
              Decline
            </Button>
            <Button 
              onClick={handleAuthorize} 
              className="flex-1"
              disabled={!selectedOrg}
            >
              Authorize {marketplace}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
