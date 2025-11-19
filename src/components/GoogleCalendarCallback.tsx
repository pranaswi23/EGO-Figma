import { useEffect, useState } from 'react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';

const apiFetch = async (endpoint: string, options: any = {}) => {
  const url = `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${publicAnonKey}`,
      ...options.headers,
    },
  });
  return response.json();
};

export function GoogleCalendarCallback() {
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [message, setMessage] = useState('Processing authorization...');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        console.log('🔄 OAuth callback page loaded');
        console.log('📍 Current URL:', window.location.href);
        console.log('👀 Opener exists:', !!window.opener);
        
        // Parse URL parameters manually (no react-router needed)
        const params = new URLSearchParams(window.location.search);
        const code = params.get('code');
        const error = params.get('error');
        const errorDescription = params.get('error_description');
        const state = params.get('state');
        
        console.log('📦 URL params:', {
          hasCode: !!code,
          code: code ? `${code.substring(0, 20)}...` : null,
          error: error,
          errorDescription: errorDescription,
          state: state
        });

        // Handle Google OAuth errors
        if (error) {
          const errorMsg = errorDescription || error;
          console.error('❌ OAuth error from Google:', error, errorDescription);
          
          // Check for specific error types
          if (error === 'access_denied') {
            setMessage('You denied access to Google Calendar. Please try again and allow access.');
          } else if (error === 'redirect_uri_mismatch') {
            setMessage('Configuration error: Redirect URI mismatch. Please contact support.');
            console.error('🔴 REDIRECT URI MISMATCH - Add this to Google Cloud Console:', window.location.origin + '/oauth-calendar-callback');
          } else {
            setMessage(`Authorization failed: ${errorMsg}`);
          }
          
          setStatus('error');
          
          // Notify parent window
          if (window.opener) {
            window.opener.postMessage({
              type: 'google-calendar-auth-error',
              error: errorMsg
            }, '*');
          }
          
          // Auto-close after 3 seconds on error
          setTimeout(() => window.close(), 3000);
          return;
        }

        if (!code) {
          console.error('❌ No authorization code received');
          console.error('🔍 Full URL:', window.location.href);
          setStatus('error');
          setMessage('No authorization code received from Google. Please try again.');
          
          if (window.opener) {
            window.opener.postMessage({
              type: 'google-calendar-auth-error',
              error: 'No authorization code received'
            }, '*');
          }
          
          // Auto-close after 3 seconds
          setTimeout(() => window.close(), 3000);
          return;
        }

        // Exchange code for token
        const baseUrl = window.location.origin;
        const redirectUri = `${baseUrl}/oauth-calendar-callback`;
        
        console.log('🔄 Exchanging authorization code for access token...');
        console.log('🔗 Redirect URI:', redirectUri);
        
        const response = await apiFetch('/calendar/exchange-token', {
          method: 'POST',
          body: JSON.stringify({ code, redirectUri })
        });

        console.log('📡 Token exchange response:', { success: response.success, hasAccessToken: !!response.accessToken });

        if (response.success) {
          console.log('✅ Successfully obtained Google Calendar access token');
          setStatus('success');
          setMessage('Successfully connected! Sending confirmation to main window...');
          
          // Notify parent window with access token
          if (window.opener) {
            console.log('📤 Sending success message to parent window');
            window.opener.postMessage({
              type: 'google-calendar-auth-success',
              accessToken: response.accessToken,
              expiresIn: response.expiresIn
            }, '*');
            console.log('✅ Message sent successfully');
          } else {
            console.error('❌ No window.opener - parent window not found!');
          }
          
          // Wait a moment before closing to ensure message is received
          setTimeout(() => {
            setMessage('Authorization complete! You can close this window.');
            console.log('💬 Message delivery confirmed, auto-closing in 1 second...');
            
            // Auto-close after showing the success state
            setTimeout(() => {
              console.log('🚪 Closing OAuth window');
              window.close();
            }, 1000);
          }, 500); // Wait 500ms to ensure postMessage is processed
        } else {
          console.error('❌ Token exchange failed:', response.error);
          setStatus('error');
          setMessage(response.error || 'Failed to exchange authorization code');
          
          if (window.opener) {
            window.opener.postMessage({
              type: 'google-calendar-auth-error',
              error: response.error
            }, '*');
          }
        }
      } catch (err: any) {
        console.error('❌ OAuth callback error:', err);
        setStatus('error');
        setMessage(err.message || 'An unexpected error occurred');
        
        if (window.opener) {
          window.opener.postMessage({
            type: 'google-calendar-auth-error',
            error: err.message
          }, '*');
        }
      }
    };

    handleCallback();
  }, []); // Run once on mount

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            {status === 'processing' && (
              <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
            )}
            {status === 'success' && (
              <CheckCircle2 className="h-12 w-12 text-green-600" />
            )}
            {status === 'error' && (
              <XCircle className="h-12 w-12 text-red-600" />
            )}
          </div>
          <CardTitle>
            {status === 'processing' && 'Connecting to Google Calendar'}
            {status === 'success' && 'Success!'}
            {status === 'error' && 'Authorization Failed'}
          </CardTitle>
          <CardDescription>{message}</CardDescription>
        </CardHeader>
        <CardContent className="text-center text-sm text-muted-foreground">
          {status === 'success' && 'This window will close automatically...'}
          {status === 'error' && 'You can close this window and try again.'}
        </CardContent>
      </Card>
    </div>
  );
}
