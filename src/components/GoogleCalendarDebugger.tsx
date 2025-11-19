import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { CheckCircle2, XCircle, AlertCircle, Loader2 } from 'lucide-react';

interface DiagnosticResult {
  step: string;
  status: 'success' | 'error' | 'warning' | 'pending';
  message: string;
  details?: string;
}

export function GoogleCalendarDebugger() {
  const [results, setResults] = useState<DiagnosticResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const addResult = (result: DiagnosticResult) => {
    setResults(prev => [...prev, result]);
  };

  const runDiagnostics = async () => {
    setResults([]);
    setIsRunning(true);

    try {
      // Step 1: Check environment variables
      addResult({
        step: '1. Environment Check',
        status: 'pending',
        message: 'Checking Supabase configuration...'
      });

      if (!projectId || projectId === 'your-project-id') {
        addResult({
          step: '1. Environment Check',
          status: 'error',
          message: 'Project ID not configured',
          details: `projectId = "${projectId}"`
        });
      } else {
        addResult({
          step: '1. Environment Check',
          status: 'success',
          message: 'Project ID configured',
          details: `Project: ${projectId}`
        });
      }

      // Step 2: Test server connectivity
      addResult({
        step: '2. Server Connectivity',
        status: 'pending',
        message: 'Testing connection to backend...'
      });

      const baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2`;
      
      try {
        const healthResponse = await fetch(`${baseUrl}/health`, {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        });

        if (healthResponse.ok) {
          addResult({
            step: '2. Server Connectivity',
            status: 'success',
            message: 'Backend server is reachable',
            details: `Status: ${healthResponse.status}`
          });
        } else {
          addResult({
            step: '2. Server Connectivity',
            status: 'error',
            message: 'Backend server returned error',
            details: `Status: ${healthResponse.status}`
          });
        }
      } catch (error: any) {
        addResult({
          step: '2. Server Connectivity',
          status: 'error',
          message: 'Cannot reach backend server',
          details: error.message
        });
      }

      // Step 3: Check Google Calendar OAuth setup
      addResult({
        step: '3. OAuth Configuration',
        status: 'pending',
        message: 'Checking Google Calendar configuration...'
      });

      try {
        const authUrlResponse = await fetch(`${baseUrl}/calendar/auth-url`, {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Origin': window.location.origin,
            'Referer': window.location.href
          }
        });

        const authData = await authUrlResponse.json();

        if (authData.success) {
          addResult({
            step: '3. OAuth Configuration',
            status: 'success',
            message: 'Google Calendar OAuth is configured',
            details: `Redirect URI: ${authData.redirectUri}`
          });

          // Extract client ID from auth URL
          const url = new URL(authData.authUrl);
          const clientId = url.searchParams.get('client_id');
          
          if (clientId) {
            addResult({
              step: '3a. Client ID',
              status: 'success',
              message: 'Google Client ID found',
              details: `ID: ${clientId.substring(0, 20)}...`
            });
          }

          // Show the redirect URI that needs to be in Google Cloud Console
          addResult({
            step: '3b. Redirect URI',
            status: 'warning',
            message: '⚠️ IMPORTANT: Add this to Google Cloud Console',
            details: `👉 ${authData.redirectUri}`
          });

        } else if (authData.setupRequired) {
          addResult({
            step: '3. OAuth Configuration',
            status: 'error',
            message: 'Google Calendar OAuth NOT configured',
            details: 'GOOGLE_CALENDAR_CLIENT_ID or GOOGLE_CALENDAR_CLIENT_SECRET is missing'
          });
        } else {
          addResult({
            step: '3. OAuth Configuration',
            status: 'error',
            message: 'OAuth configuration error',
            details: authData.error || 'Unknown error'
          });
        }
      } catch (error: any) {
        addResult({
          step: '3. OAuth Configuration',
          status: 'error',
          message: 'Failed to check OAuth configuration',
          details: error.message
        });
      }

      // Step 4: Check callback page
      addResult({
        step: '4. Callback Page',
        status: 'pending',
        message: 'Checking OAuth callback page...'
      });

      try {
        const callbackResponse = await fetch('/oauth-calendar-callback.html');
        if (callbackResponse.ok) {
          addResult({
            step: '4. Callback Page',
            status: 'success',
            message: 'OAuth callback page exists',
            details: `URL: ${window.location.origin}/oauth-calendar-callback.html`
          });
        } else {
          addResult({
            step: '4. Callback Page',
            status: 'error',
            message: 'OAuth callback page not found',
            details: `Status: ${callbackResponse.status}`
          });
        }
      } catch (error: any) {
        addResult({
          step: '4. Callback Page',
          status: 'error',
          message: 'Cannot access callback page',
          details: error.message
        });
      }

      // Step 5: LocalStorage check
      addResult({
        step: '5. Storage',
        status: 'pending',
        message: 'Checking stored credentials...'
      });

      const storedProjectId = localStorage.getItem('epic_project_id');
      const storedToken = localStorage.getItem('google_calendar_token');
      const storedExpiry = localStorage.getItem('google_calendar_token_expiry');

      if (storedProjectId === projectId) {
        addResult({
          step: '5a. Project ID Storage',
          status: 'success',
          message: 'Project ID stored correctly',
          details: storedProjectId
        });
      } else {
        addResult({
          step: '5a. Project ID Storage',
          status: 'warning',
          message: 'Project ID not stored or mismatch',
          details: `Stored: ${storedProjectId || 'none'}, Expected: ${projectId}`
        });
      }

      if (storedToken) {
        const expiry = storedExpiry ? new Date(storedExpiry) : null;
        const isExpired = expiry ? expiry < new Date() : true;

        if (isExpired) {
          addResult({
            step: '5b. Access Token',
            status: 'warning',
            message: 'Access token exists but expired',
            details: `Expired: ${expiry?.toLocaleString()}`
          });
        } else {
          addResult({
            step: '5b. Access Token',
            status: 'success',
            message: 'Valid access token found',
            details: `Expires: ${expiry?.toLocaleString()}`
          });
        }
      } else {
        addResult({
          step: '5b. Access Token',
          status: 'warning',
          message: 'No access token stored (expected for first use)',
          details: 'Token will be obtained after OAuth authorization'
        });
      }

    } catch (error: any) {
      addResult({
        step: 'General Error',
        status: 'error',
        message: 'Diagnostic test failed',
        details: error.message
      });
    } finally {
      setIsRunning(false);
    }
  };

  const testOAuthPopup = () => {
    const width = 600;
    const height = 700;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;

    const testWindow = window.open(
      'about:blank',
      'OAuth Test',
      `width=${width},height=${height},left=${left},top=${top}`
    );

    if (testWindow) {
      testWindow.document.write(`
        <html>
          <head><title>Popup Test</title></head>
          <body style="font-family: sans-serif; padding: 40px; text-align: center;">
            <h1 style="color: #10b981;">✅ Popup Works!</h1>
            <p>If you can see this, popups are not blocked.</p>
            <button onclick="window.close()" style="padding: 10px 20px; font-size: 16px; cursor: pointer;">
              Close Window
            </button>
          </body>
        </html>
      `);
      
      addResult({
        step: 'Popup Test',
        status: 'success',
        message: 'Popup window opened successfully',
        details: 'Popups are allowed for this site'
      });
    } else {
      addResult({
        step: 'Popup Test',
        status: 'error',
        message: 'Popup was blocked',
        details: 'Please allow popups for this site and try again'
      });
    }
  };

  const clearStoredData = () => {
    localStorage.removeItem('google_calendar_token');
    localStorage.removeItem('google_calendar_token_expiry');
    localStorage.removeItem('epic_project_id');
    
    addResult({
      step: 'Clear Storage',
      status: 'success',
      message: 'Cleared all stored OAuth data',
      details: 'Run diagnostics again to verify'
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      case 'pending':
        return <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: any = {
      success: 'default',
      error: 'destructive',
      warning: 'secondary',
      pending: 'outline'
    };
    return variants[status] || 'outline';
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <Card className="p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-2xl mb-2">🔍 Google Calendar OAuth Debugger</h2>
            <p className="text-sm text-gray-600">
              This tool will help diagnose any issues with your Google Calendar integration
            </p>
          </div>

          <div className="flex gap-3">
            <Button 
              onClick={runDiagnostics}
              disabled={isRunning}
              className="bg-[#7cb342] hover:bg-[#6a9b37]"
            >
              {isRunning ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Running...
                </>
              ) : (
                'Run Full Diagnostics'
              )}
            </Button>

            <Button
              onClick={testOAuthPopup}
              variant="outline"
            >
              Test Popup
            </Button>

            <Button
              onClick={clearStoredData}
              variant="outline"
            >
              Clear Storage
            </Button>
          </div>
        </div>
      </Card>

      {results.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg mb-4">Diagnostic Results</h3>
          
          <div className="space-y-3">
            {results.map((result, index) => (
              <div 
                key={index}
                className={`p-4 rounded-lg border-2 ${
                  result.status === 'success' ? 'bg-green-50 border-green-200' :
                  result.status === 'error' ? 'bg-red-50 border-red-200' :
                  result.status === 'warning' ? 'bg-yellow-50 border-yellow-200' :
                  'bg-blue-50 border-blue-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    {getStatusIcon(result.status)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{result.step}</span>
                      <Badge variant={getStatusBadge(result.status)}>
                        {result.status}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-gray-700 mb-1">
                      {result.message}
                    </p>
                    
                    {result.details && (
                      <pre className="text-xs bg-white/50 p-2 rounded mt-2 overflow-x-auto">
                        {result.details}
                      </pre>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium mb-2">Summary</h4>
            <div className="grid grid-cols-4 gap-4 text-sm">
              <div>
                <div className="text-gray-600">Total Tests</div>
                <div className="text-xl font-bold">{results.length}</div>
              </div>
              <div>
                <div className="text-gray-600">Passed</div>
                <div className="text-xl font-bold text-green-600">
                  {results.filter(r => r.status === 'success').length}
                </div>
              </div>
              <div>
                <div className="text-gray-600">Warnings</div>
                <div className="text-xl font-bold text-yellow-600">
                  {results.filter(r => r.status === 'warning').length}
                </div>
              </div>
              <div>
                <div className="text-gray-600">Errors</div>
                <div className="text-xl font-bold text-red-600">
                  {results.filter(r => r.status === 'error').length}
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      <Card className="p-6 bg-blue-50">
        <h3 className="font-medium mb-3">📋 Quick Checklist</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <span>1.</span>
            <span>
              Go to <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Google Cloud Console</a>
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span>2.</span>
            <span>Find your OAuth 2.0 Client ID and click the edit (pencil) icon</span>
          </div>
          <div className="flex items-start gap-2">
            <span>3.</span>
            <span>
              Under "Authorized redirect URIs", add: <code className="bg-white px-2 py-1 rounded text-xs">{window.location.origin}/oauth-calendar-callback.html</code>
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span>4.</span>
            <span>Click SAVE at the bottom</span>
          </div>
          <div className="flex items-start gap-2">
            <span>5.</span>
            <span>Wait 10 seconds for changes to propagate</span>
          </div>
          <div className="flex items-start gap-2">
            <span>6.</span>
            <span>Run diagnostics above to verify setup</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
