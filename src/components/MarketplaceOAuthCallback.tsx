import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { CheckCircle, XCircle, RefreshCw, AlertCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

/**
 * OAuth Callback Handler - ORGANIZATION-AWARE
 * 
 * This component handles OAuth redirects from marketplace authorization flows.
 * It properly associates marketplace connections with the user's organization.
 * 
 * Flow:
 * 1. Extract authorization code and state (contains organizationId + marketplace)
 * 2. Send to backend to exchange for access/refresh tokens
 * 3. Backend stores tokens scoped to the organization
 * 4. Close OAuth window and notify parent
 */

export default function MarketplaceOAuthCallback() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [marketplace, setMarketplace] = useState<string>('');
  const [organization, setOrganization] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    // Parse URL parameters
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    const errorParam = params.get('error');
    const errorDescription = params.get('error_description');
    const spapi_oauth_code = params.get('spapi_oauth_code'); // Amazon uses this instead of 'code'
    const selling_partner_id = params.get('selling_partner_id'); // Amazon seller ID

    console.log('📥 OAuth Callback - Params:', { 
      code, 
      spapi_oauth_code, 
      state, 
      selling_partner_id,
      error: errorParam 
    });

    if (errorParam) {
      setStatus('error');
      setError(errorDescription || errorParam);
      
      // Notify parent window
      if (window.opener) {
        window.opener.postMessage({
          type: 'oauth_error',
          error: errorDescription || errorParam
        }, '*');
      }
      return;
    }

    // Amazon uses 'spapi_oauth_code' instead of 'code'
    const authCode = spapi_oauth_code || code;

    if (!authCode || !state) {
      setStatus('error');
      setError('Missing authorization code or state parameter');
      console.error('❌ Missing required OAuth parameters');
      return;
    }

    // State format: "marketplace_organizationId_timestamp"
    // Example: "Amazon_org_epicglobal_main_1234567890"
    const stateParts = state.split('_');
    const marketplaceName = stateParts[0];
    const organizationId = stateParts.slice(1, -1).join('_'); // Reconstruct org ID
    
    setMarketplace(marketplaceName);
    setOrganization(organizationId);

    console.log('🔐 Exchanging OAuth code for tokens...', {
      marketplace: marketplaceName,
      organizationId: organizationId
    });

    // Exchange code for access tokens via backend
    exchangeOAuthToken(authCode, state, marketplaceName, organizationId, selling_partner_id);
  }, []);

  const exchangeOAuthToken = async (
    code: string, 
    state: string, 
    marketplace: string,
    organizationId: string,
    sellerId?: string | null
  ) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/amazon/oauth/token`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ 
            code, 
            state,
            organizationId, // Pass organization context!
            sellerId
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || errorData.hint || 'Failed to exchange token');
      }

      const data = await response.json();
      console.log('✅ OAuth token exchange successful!', data);

      setStatus('success');
      
      // Notify parent window of successful connection
      if (window.opener) {
        window.opener.postMessage({
          type: 'oauth_success',
          marketplace: marketplace,
          organizationId: organizationId,
          accountId: data.accountId,
          sellerId: data.sellerInfo?.sellerId || sellerId,
          sellerInfo: data.sellerInfo
        }, '*');
        
        // Auto-close window after 2 seconds
        setTimeout(() => {
          window.close();
        }, 2000);
      }
    } catch (err: any) {
      console.error('❌ OAuth token exchange failed:', err);
      setStatus('error');
      setError(err.message || 'Failed to connect to marketplace');
      
      // Notify parent of error
      if (window.opener) {
        window.opener.postMessage({
          type: 'oauth_error',
          error: err.message
        }, '*');
      }
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {status === 'loading' && <RefreshCw className="h-5 w-5 animate-spin text-blue-500" />}
            {status === 'success' && <CheckCircle className="h-5 w-5 text-green-500" />}
            {status === 'error' && <XCircle className="h-5 w-5 text-red-500" />}
            {status === 'loading' && 'Connecting...'}
            {status === 'success' && 'Successfully Connected!'}
            {status === 'error' && 'Connection Failed'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {status === 'loading' && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Exchanging authorization code for access token...
              </AlertDescription>
            </Alert>
          )}
          
          {status === 'success' && (
            <>
              <Alert className="bg-green-50 border-green-200">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  Successfully connected to {marketplace}! This window will close automatically.
                </AlertDescription>
              </Alert>
              <p className="text-sm text-muted-foreground text-center">
                Syncing your account data...
              </p>
            </>
          )}
          
          {status === 'error' && (
            <>
              <Alert className="bg-red-50 border-red-200">
                <XCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  {error || 'Failed to connect to marketplace'}
                </AlertDescription>
              </Alert>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => window.close()}
              >
                Close Window
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
