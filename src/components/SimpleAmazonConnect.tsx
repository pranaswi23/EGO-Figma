import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Store, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface SimpleAmazonConnectProps {
  onSuccess?: () => void;
}

export default function SimpleAmazonConnect({ onSuccess }: SimpleAmazonConnectProps) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connectedAccounts, setConnectedAccounts] = useState<any[]>([]);

  // Simple one-click connect
  const handleConnectAmazon = async () => {
    try {
      setIsConnecting(true);
      setError(null);

      // Generate state for OAuth
      const state = `amazon_${Date.now()}`;
      
      // Store state in sessionStorage to verify callback
      sessionStorage.setItem('amazon_oauth_state', state);
      
      // Call backend to get OAuth URL
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/amazon/oauth/url`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({ state })
        }
      );

      if (!response.ok) {
        throw new Error('Failed to get Amazon authorization URL');
      }

      const data = await response.json();
      
      if (!data.authUrl) {
        throw new Error('No authorization URL received');
      }

      // Open OAuth in popup window
      const width = 600;
      const height = 700;
      const left = (window.screen.width - width) / 2;
      const top = (window.screen.height - height) / 2;
      
      const popup = window.open(
        data.authUrl,
        'Amazon Authorization',
        `width=${width},height=${height},left=${left},top=${top}`
      );

      // Listen for callback
      const checkPopup = setInterval(() => {
        if (popup?.closed) {
          clearInterval(checkPopup);
          setIsConnecting(false);
          
          // Check if authorization was successful
          const success = sessionStorage.getItem('amazon_oauth_success');
          if (success === 'true') {
            sessionStorage.removeItem('amazon_oauth_success');
            loadConnectedAccounts();
            onSuccess?.();
          } else {
            setError('Authorization was cancelled or failed');
          }
        }
      }, 500);

    } catch (err) {
      console.error('Error connecting to Amazon:', err);
      setError(err instanceof Error ? err.message : 'Failed to connect to Amazon');
      setIsConnecting(false);
    }
  };

  const loadConnectedAccounts = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/amazon/accounts`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setConnectedAccounts(data.accounts || []);
      }
    } catch (err) {
      console.error('Error loading accounts:', err);
    }
  };

  // Load accounts on mount
  React.useEffect(() => {
    loadConnectedAccounts();
  }, []);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Store className="h-5 w-5" />
                Connect to Amazon
              </CardTitle>
              <CardDescription>
                Connect your Amazon Seller Central account in one click
              </CardDescription>
            </div>
            <Button
              onClick={handleConnectAmazon}
              disabled={isConnecting}
              className="bg-[#ff8c42] hover:bg-[#ff8c42]/90"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Store className="mr-2 h-4 w-4" />
                  Connect Amazon Account
                </>
              )}
            </Button>
          </div>
        </CardHeader>

        {error && (
          <CardContent>
            <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-md">
              <AlertCircle className="h-4 w-4" />
              <span className="text-sm">{error}</span>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Connected Accounts */}
      {connectedAccounts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Connected Accounts</CardTitle>
            <CardDescription>
              Your connected Amazon seller accounts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {connectedAccounts.map((account) => (
                <div
                  key={account.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <Store className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="font-medium">Amazon Seller Account</p>
                      <p className="text-sm text-gray-500">
                        Connected {new Date(account.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    <CheckCircle2 className="mr-1 h-3 w-3" />
                    Connected
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* How it Works */}
      <Card>
        <CardHeader>
          <CardTitle>How It Works</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="font-semibold text-[#7cb342]">1.</span>
              Click "Connect Amazon Account" button
            </li>
            <li className="flex items-start gap-2">
              <span className="font-semibold text-[#7cb342]">2.</span>
              Log in to your Amazon Seller Central account
            </li>
            <li className="flex items-start gap-2">
              <span className="font-semibold text-[#7cb342]">3.</span>
              Authorize Epic Global to access your account
            </li>
            <li className="flex items-start gap-2">
              <span className="font-semibold text-[#7cb342]">4.</span>
              Done! Your products and orders will sync automatically
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
