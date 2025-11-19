import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { CheckCircle, Store, Shield, AlertCircle, ExternalLink } from 'lucide-react';

/**
 * OAuth Flow Simulator
 * 
 * This component simulates a marketplace's OAuth authorization page.
 * It allows testing the OAuth flow without needing real marketplace credentials.
 * 
 * In production, users would be redirected to the actual marketplace's OAuth page.
 */

interface OAuthSimulatorProps {
  marketplace: string;
  clientId: string;
  scopes: string;
  redirectUri: string;
  state: string;
}

export default function MarketplaceOAuthSimulator() {
  const [params, setParams] = useState<OAuthSimulatorProps | null>(null);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    // Parse OAuth parameters from URL
    const urlParams = new URLSearchParams(window.location.search);
    
    setParams({
      marketplace: urlParams.get('marketplace') || 'Unknown',
      clientId: urlParams.get('client_id') || '',
      scopes: urlParams.get('scope') || '',
      redirectUri: urlParams.get('redirect_uri') || '',
      state: urlParams.get('state') || ''
    });
  }, []);

  const handleAuthorize = () => {
    if (!params) return;

    setAuthorized(true);

    // Generate a fake authorization code
    const authCode = `auth_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // Redirect back to callback with code
    setTimeout(() => {
      // Parse the redirect URI to add our params correctly
      const redirectUrl = new URL(params.redirectUri);
      redirectUrl.searchParams.append('code', authCode);
      redirectUrl.searchParams.append('state', params.state);
      window.location.href = redirectUrl.toString();
    }, 1000);
  };

  const handleDeny = () => {
    if (!params) return;
    
    // Parse the redirect URI to add our params correctly
    const redirectUrl = new URL(params.redirectUri);
    redirectUrl.searchParams.append('error', 'access_denied');
    redirectUrl.searchParams.append('error_description', 'User denied authorization');
    redirectUrl.searchParams.append('state', params.state);
    window.location.href = redirectUrl.toString();
  };

  if (!params) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6">
            <p className="text-center text-muted-foreground">Loading authorization request...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const marketplace = params.state.split('_')[0];
  const scopeList = params.scopes.split(' ').filter(Boolean);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="max-w-lg w-full shadow-xl">
        <CardHeader className="border-b bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <Store className="h-6 w-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl">{marketplace}</CardTitle>
                <p className="text-sm text-muted-foreground">Authorization Request</p>
              </div>
            </div>
            <Badge variant="outline" className="border-blue-500 text-blue-600">
              <Shield className="h-3 w-3 mr-1" />
              OAuth 2.0
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6 pt-6">
          {!authorized ? (
            <>
              <Alert className="bg-blue-50 border-blue-200">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-900">
                  <strong>Epic Global Omnichannel</strong> is requesting access to your {marketplace} account
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <div>
                  <h3 className="font-medium mb-2 flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    This will allow Epic Global to:
                  </h3>
                  <ul className="space-y-2 ml-6">
                    {scopeList.map((scope, index) => (
                      <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-green-500 mt-0.5">•</span>
                        <span>{getScopeDescription(scope, marketplace)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Application:</span>
                    <span className="font-mono text-xs">Epic Global Omnichannel</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Client ID:</span>
                    <span className="font-mono text-xs">{params.clientId.substring(0, 20)}...</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Redirect URI:</span>
                    <span className="font-mono text-xs break-all">{params.redirectUri.split('/').pop()}</span>
                  </div>
                </div>

                <Alert>
                  <Shield className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    <strong>Note:</strong> This is a test/development OAuth simulator. 
                    In production, you would see {marketplace}'s actual authorization page.
                  </AlertDescription>
                </Alert>
              </div>

              <div className="flex gap-3 pt-4">
                <Button 
                  className="flex-1" 
                  onClick={handleAuthorize}
                  size="lg"
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Authorize
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleDeny}
                  size="lg"
                >
                  Deny
                </Button>
              </div>

              <p className="text-xs text-center text-muted-foreground">
                By authorizing, you allow Epic Global to access your {marketplace} account 
                with the permissions listed above. You can revoke access at any time.
              </p>
            </>
          ) : (
            <div className="py-8 text-center space-y-4">
              <div className="flex justify-center">
                <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-8 w-8 text-green-600 animate-pulse" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-lg">Authorization Granted</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Redirecting back to Epic Global...
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Real OAuth Link */}
      <div className="fixed bottom-4 right-4">
        <Card className="shadow-lg">
          <CardContent className="p-4">
            <Button
              variant="link"
              className="h-auto p-0 text-xs"
              onClick={() => window.open(getRealOAuthUrl(marketplace), '_blank')}
            >
              <ExternalLink className="mr-1 h-3 w-3" />
              View Real {marketplace} OAuth Docs
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function getScopeDescription(scope: string, marketplace: string): string {
  const descriptions: Record<string, string> = {
    'profile:read': 'View your seller profile information',
    'messaging:write': 'Send messages on your behalf',
    'orders': 'Read and manage your orders',
    'inventory': 'Read and update your inventory levels',
    'listings': 'View and modify your product listings',
    'pricing': 'Access and update product pricing',
    'read_products': 'View your product catalog',
    'write_products': 'Create and edit products',
    'read_orders': 'Access order information',
    'read_inventory': 'View inventory data',
    'https://api.ebay.com/oauth/api_scope': 'Access your eBay account data',
    'https://api.ebay.com/oauth/api_scope/sell.inventory': 'Manage your inventory on eBay'
  };

  return descriptions[scope] || scope;
}

function getRealOAuthUrl(marketplace: string): string {
  const urls: Record<string, string> = {
    'Amazon': 'https://developer-docs.amazon.com/sp-api/docs/website-authorization-workflow',
    'Walmart': 'https://developer.walmart.com/doc/us/us-mp/us-mp-auth/',
    'eBay': 'https://developer.ebay.com/api-docs/static/oauth-authorization-code-grant.html',
    'Shopify': 'https://shopify.dev/docs/apps/auth/oauth'
  };

  return urls[marketplace] || 'https://oauth.net/2/';
}
