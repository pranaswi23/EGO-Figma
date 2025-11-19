import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Alert, AlertDescription } from './ui/alert';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { Key, Copy, CheckCircle, XCircle, Clock, Activity, Trash2, Eye, EyeOff, AlertTriangle, ChevronDown, ChevronUp, Search, Filter } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { copyToClipboard } from '../utils/clipboardUtils';

interface APIKey {
  id: string;
  name: string;
  description: string;
  keyPreview: string;
  status: 'active' | 'revoked' | 'expired';
  permissions: {
    products?: { read: boolean; write: boolean; delete: boolean };
    inventory?: { read: boolean; write: boolean; delete: boolean };
    orders?: { read: boolean; write: boolean; delete: boolean };
    brands?: { read: boolean; write: boolean; delete: boolean };
    purchaseOrders?: { read: boolean; write: boolean; delete: boolean };
    reports?: { read: boolean; write: boolean; delete: boolean };
  };
  createdAt: string;
  expiresAt?: string;
  lastUsedAt?: string;
  usageCount: number;
  rateLimitPerMinute: number;
  rateLimitPerHour: number;
  metadata?: {
    companyName?: string;
    contactEmail?: string;
  };
}

interface AuditLog {
  id: string;
  method: string;
  endpoint: string;
  statusCode: number;
  responseTime: number;
  timestamp: string;
  success: boolean;
  error?: string;
}

export function APIKeyManagement() {
  const [apiKeys, setApiKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newKeyData, setNewKeyData] = useState<any>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [keyLogs, setKeyLogs] = useState<AuditLog[]>([]);
  const [keyStats, setKeyStats] = useState<any>(null);
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Form state for new API key
  const [form, setForm] = useState({
    name: '',
    description: '',
    companyName: '',
    contactEmail: '',
    expiresInDays: 365,
    rateLimitTier: 'standard',
    permissions: {
      products: { read: true, write: false, delete: false },
      inventory: { read: true, write: false, delete: false },
      brands: { read: true, write: false, delete: false },
      orders: { read: false, write: false, delete: false },
      purchaseOrders: { read: false, write: false, delete: false },
      reports: { read: false, write: false, delete: false },
    },
  });

  useEffect(() => {
    initializeOrganization();
    loadAPIKeys();
  }, []);
  
  const initializeOrganization = async () => {
    try {
      console.log('🔧 Initializing organization...');
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/initialize`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json',
          },
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Organization initialized:', data.organization?.name);
      }
    } catch (error) {
      console.error('Failed to initialize organization:', error);
    }
  };

  useEffect(() => {
    if (selectedKey) {
      loadKeyLogs(selectedKey);
      loadKeyStats(selectedKey);
    }
  }, [selectedKey]);

  const loadAPIKeys = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/api-keys/list`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setApiKeys(data.keys || []);
      }
    } catch (error) {
      console.error('Failed to load API keys:', error);
      toast.error('Failed to load API keys');
    } finally {
      setLoading(false);
    }
  };

  const loadKeyLogs = async (keyId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/api-keys/${keyId}/logs?limit=50`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setKeyLogs(data.logs || []);
      }
    } catch (error) {
      console.error('Failed to load logs:', error);
    }
  };

  const loadKeyStats = async (keyId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/api-keys/${keyId}/stats`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setKeyStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const createAPIKey = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/api-keys/create`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: form.name,
            description: form.description,
            permissions: form.permissions,
            rateLimitTier: form.rateLimitTier,
            expiresInDays: form.expiresInDays,
            metadata: {
              companyName: form.companyName,
              contactEmail: form.contactEmail,
            },
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        setNewKeyData(data.apiKey);
        toast.success('API key created successfully');
        loadAPIKeys();
      } else {
        toast.error('Failed to create API key');
      }
    } catch (error) {
      console.error('Failed to create API key:', error);
      toast.error('Failed to create API key');
    }
  };

  const revokeAPIKey = async (keyId: string) => {
    if (!confirm('Are you sure you want to revoke this API key? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/api-keys/${keyId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        toast.success('API key revoked successfully');
        loadAPIKeys();
      } else {
        toast.error('Failed to revoke API key');
      }
    } catch (error) {
      console.error('Failed to revoke API key:', error);
      toast.error('Failed to revoke API key');
    }
  };

  const handleCopyToClipboard = async (text: string) => {
    try {
      console.log('Attempting to copy:', text?.substring(0, 20) + '...');
      const success = await copyToClipboard(text);
      console.log('Copy result:', success);
      if (success) {
        toast.success('Copied to clipboard');
      } else {
        toast.error('Failed to copy. Please select and copy manually.');
      }
    } catch (error) {
      console.error('Copy error:', error);
      toast.error('Failed to copy. Please select and copy manually.');
    }
  };

  const testAPIKey = async (apiKey: string) => {
    try {
      console.log('\n========================================');
      console.log('🧪 [Frontend] Starting API Key Test');
      console.log('========================================');
      toast.info('Testing API key...');
      
      console.log('🔍 [Frontend] API key length:', apiKey.length);
      console.log('🔍 [Frontend] API key preview:', `${apiKey.substring(0, 15)}...${apiKey.substring(apiKey.length - 4)}`);
      console.log('🔍 [Frontend] API key starts with:', apiKey.substring(0, 8));
      console.log('🔍 [Frontend] Project ID:', projectId);
      console.log('🔍 [Frontend] Anon Key present:', publicAnonKey ? 'Yes' : 'No');
      
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/api-keys/test`;
      console.log('🔍 [Frontend] Request URL:', url);
      console.log('🔍 [Frontend] X-API-Key header:', apiKey);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'X-API-Key': apiKey,
          'Content-Type': 'application/json',
        },
      });

      console.log('📡 [Frontend] Response status:', response.status);
      console.log('📡 [Frontend] Response status text:', response.statusText);
      console.log('📡 [Frontend] Response headers:', Object.fromEntries(response.headers.entries()));

      const result = await response.json();
      console.log('📡 [Frontend] Response body:', JSON.stringify(result, null, 2));

      if (result.success) {
        toast.success('✅ API key is valid!');
        console.log('✅ [Frontend] API Key Test PASSED');
        console.log('✅ [Frontend] Authentication:', result.authentication);
        console.log('✅ [Frontend] Permissions:', result.permissions);
        console.log('✅ [Frontend] Rate Limits:', result.rateLimits);
        console.log('✅ [Frontend] Usage:', result.usage);
        console.log('========================================\n');
      } else {
        const errorMsg = result.message || result.error || 'Unknown error';
        toast.error(`❌ API Key Test Failed: ${errorMsg}`);
        console.error('❌ [Frontend] API Key Test FAILED');
        console.error('❌ [Frontend] Error:', errorMsg);
        if (result.debug) {
          console.error('❌ [Frontend] Debug info:', result.debug);
        }
        console.log('========================================\n');
      }
    } catch (error) {
      console.error('❌ API Key Test Error:', error);
      toast.error('Failed to test API key');
    }
  };

  const togglePermission = (resource: string, action: string) => {
    setForm({
      ...form,
      permissions: {
        ...form.permissions,
        [resource]: {
          ...form.permissions[resource as keyof typeof form.permissions],
          [action]: !form.permissions[resource as keyof typeof form.permissions]?.[action as keyof typeof form.permissions.products],
        },
      },
    });
  };

  // Filter API keys based on search and status
  const filteredApiKeys = apiKeys.filter((key) => {
    const matchesSearch =
      searchTerm === '' ||
      key.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      key.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      key.keyPreview.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || key.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading API keys...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Important Notice */}
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Important:</strong> Only API keys created through Epic Global's system will work. 
          External API keys (Stripe, other services, etc.) are not accepted. 
          Create a new key using the button below.
        </AlertDescription>
      </Alert>

      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2">
              <Key className="h-5 w-5" />
              API Key Management
            </h2>
            <p className="text-muted-foreground">
              Secure third-party access to your Epic Global data
            </p>
          </div>

          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setNewKeyData(null)}>
                <Key className="h-4 w-4 mr-2" />
                Create API Key
              </Button>
            </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            {newKeyData ? (
              /* Show new key once created */
              <div>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-green-600">
                    <CheckCircle className="h-5 w-5" />
                    API Key Created Successfully
                  </DialogTitle>
                  <DialogDescription>
                    Save this key securely. You won't be able to see it again.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 mt-6">
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Important:</strong> This key will only be shown once. Copy it now and store it securely.
                    </AlertDescription>
                  </Alert>

                  <div>
                    <Label>API Key</Label>
                    <div className="flex gap-2 mt-2">
                      <Input
                        value={newKeyData.key}
                        readOnly
                        className="font-mono text-sm"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async (e) => {
                          e.preventDefault();
                          await handleCopyToClipboard(newKeyData.key);
                        }}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <Label>Name</Label>
                      <p className="text-muted-foreground">{newKeyData.name}</p>
                    </div>
                    <div>
                      <Label>Created</Label>
                      <p className="text-muted-foreground">
                        {new Date(newKeyData.createdAt).toLocaleString()}
                      </p>
                    </div>
                    {newKeyData.expiresAt && (
                      <div>
                        <Label>Expires</Label>
                        <p className="text-muted-foreground">
                          {new Date(newKeyData.expiresAt).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                    <div>
                      <Label>Rate Limit</Label>
                      <p className="text-muted-foreground">
                        {newKeyData.rateLimitPerMinute}/min, {newKeyData.rateLimitPerHour}/hour
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      className="flex-1"
                      variant="outline"
                      onClick={() => testAPIKey(newKeyData.key)}
                    >
                      <Activity className="h-4 w-4 mr-2" />
                      Test API Key
                    </Button>
                    <Button
                      className="flex-1"
                      onClick={() => {
                        setCreateDialogOpen(false);
                        setNewKeyData(null);
                      }}
                    >
                      Done
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              /* Create new key form */
              <div>
                <DialogHeader>
                  <DialogTitle>Create New API Key</DialogTitle>
                  <DialogDescription>
                    Configure access permissions and limits for third-party integrations
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 mt-6">
                  {/* Basic Info */}
                  <div>
                    <Label>Name *</Label>
                    <Input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g., Osello Integration"
                    />
                  </div>

                  <div>
                    <Label>Description</Label>
                    <Textarea
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="What will this key be used for?"
                      rows={2}
                    />
                  </div>

                  {/* Company Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Company Name</Label>
                      <Input
                        value={form.companyName}
                        onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                        placeholder="e.g., Osello"
                      />
                    </div>
                    <div>
                      <Label>Contact Email</Label>
                      <Input
                        type="email"
                        value={form.contactEmail}
                        onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                        placeholder="contact@company.com"
                      />
                    </div>
                  </div>

                  {/* Rate Limit */}
                  <div>
                    <Label>Rate Limit Tier</Label>
                    <select
                      className="w-full p-2 border rounded-md"
                      value={form.rateLimitTier}
                      onChange={(e) => setForm({ ...form, rateLimitTier: e.target.value })}
                    >
                      <option value="free">Free (10/min, 100/hour)</option>
                      <option value="standard">Standard (60/min, 1000/hour)</option>
                      <option value="premium">Premium (300/min, 5000/hour)</option>
                      <option value="enterprise">Enterprise (1000/min, 20000/hour)</option>
                    </select>
                  </div>

                  {/* Expiration */}
                  <div>
                    <Label>Expires In (Days)</Label>
                    <Input
                      type="number"
                      value={form.expiresInDays}
                      onChange={(e) => setForm({ ...form, expiresInDays: parseInt(e.target.value) })}
                      min={1}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Key will expire on {new Date(Date.now() + form.expiresInDays * 24 * 60 * 60 * 1000).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Permissions */}
                  <div>
                    <Label className="mb-3 block">Permissions</Label>
                    <div className="space-y-3 border rounded-lg p-4">
                      {Object.keys(form.permissions).map((resource) => (
                        <div key={resource} className="space-y-2">
                          <p className="capitalize">{resource}</p>
                          <div className="flex gap-4 ml-4">
                            {['read', 'write', 'delete'].map((action) => (
                              <label key={action} className="flex items-center gap-2 text-sm">
                                <Switch
                                  checked={form.permissions[resource as keyof typeof form.permissions]?.[action as keyof typeof form.permissions.products]}
                                  onCheckedChange={() => togglePermission(resource, action)}
                                />
                                <span className="capitalize">{action}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      className="flex-1"
                      onClick={createAPIKey}
                      disabled={!form.name}
                    >
                      Create API Key
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setCreateDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filter */}
      {apiKeys.length > 0 && (
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search API keys..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="revoked">Revoked</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>
          {(searchTerm || statusFilter !== 'all') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
              }}
            >
              Clear Filters
            </Button>
          )}
        </div>
      )}
      </div>

      {/* Results Count */}
      {apiKeys.length > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {filteredApiKeys.length} of {apiKeys.length} API key{apiKeys.length !== 1 ? 's' : ''}
          </p>
        </div>
      )}

      {/* API Keys List */}
      {apiKeys.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Key className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="mb-2">No API Keys Yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first API key to allow third-party services to access your data
            </p>
            <Button onClick={() => setCreateDialogOpen(true)}>
              Create First API Key
            </Button>
          </CardContent>
        </Card>
      ) : filteredApiKeys.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="mb-2">No API Keys Found</h3>
            <p className="text-muted-foreground mb-4">
              No API keys match your search criteria
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
              }}
            >
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredApiKeys.map((apiKey) => (
            <Card key={apiKey.id}>
              <Collapsible
                open={expandedCards.has(apiKey.id)}
                onOpenChange={(open) => {
                  const newExpanded = new Set(expandedCards);
                  if (open) {
                    newExpanded.add(apiKey.id);
                  } else {
                    newExpanded.delete(apiKey.id);
                  }
                  setExpandedCards(newExpanded);
                }}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CollapsibleTrigger asChild>
                      <div className="flex items-center gap-2 flex-1 cursor-pointer">
                        {expandedCards.has(apiKey.id) ? (
                          <ChevronUp className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        )}
                        <div className="flex-1">
                          <CardTitle className="flex items-center gap-2">
                            {apiKey.name}
                            <Badge
                              variant={
                                apiKey.status === 'active'
                                  ? 'default'
                                  : apiKey.status === 'revoked'
                                  ? 'destructive'
                                  : 'secondary'
                              }
                            >
                              {apiKey.status === 'active' && <CheckCircle className="h-3 w-3 mr-1" />}
                              {apiKey.status === 'revoked' && <XCircle className="h-3 w-3 mr-1" />}
                              {apiKey.status === 'expired' && <Clock className="h-3 w-3 mr-1" />}
                              {apiKey.status}
                            </Badge>
                          </CardTitle>
                          <CardDescription>{apiKey.description}</CardDescription>
                        </div>
                      </div>
                    </CollapsibleTrigger>
                    {apiKey.status === 'active' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => revokeAPIKey(apiKey.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                </CardHeader>

                <CollapsibleContent>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Key Preview */}
                      <div className="flex items-center gap-2 p-3 bg-muted rounded-md font-mono text-sm">
                        <code className="flex-1">{apiKey.keyPreview}</code>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={async (e) => {
                            e.preventDefault();
                            await handleCopyToClipboard(apiKey.keyPreview);
                          }}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Usage</p>
                          <p>{apiKey.usageCount.toLocaleString()} requests</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Rate Limit</p>
                          <p>{apiKey.rateLimitPerMinute}/min</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Last Used</p>
                          <p>
                            {apiKey.lastUsedAt
                              ? new Date(apiKey.lastUsedAt).toLocaleDateString()
                              : 'Never'}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Created</p>
                          <p>{new Date(apiKey.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>

                      {/* Permissions Summary */}
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Permissions:</p>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(apiKey.permissions).map(([resource, perms]) => {
                            const actions = [];
                            if (perms.read) actions.push('read');
                            if (perms.write) actions.push('write');
                            if (perms.delete) actions.push('delete');
                            if (actions.length === 0) return null;
                            return (
                              <Badge key={resource} variant="outline">
                                {resource}: {actions.join(', ')}
                              </Badge>
                            );
                          })}
                        </div>
                      </div>

                      {/* View Details */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedKey(selectedKey === apiKey.id ? null : apiKey.id)}
                      >
                        <Activity className="h-4 w-4 mr-2" />
                        {selectedKey === apiKey.id ? 'Hide' : 'View'} Activity
                      </Button>

                      {/* Activity Details */}
                      {selectedKey === apiKey.id && (
                        <div className="border-t pt-4 mt-4">
                          <Tabs defaultValue="logs">
                            <TabsList>
                              <TabsTrigger value="logs">Recent Logs</TabsTrigger>
                              <TabsTrigger value="stats">Statistics</TabsTrigger>
                            </TabsList>

                            <TabsContent value="logs" className="space-y-2">
                              {keyLogs.length === 0 ? (
                                <p className="text-sm text-muted-foreground py-4 text-center">
                                  No activity yet
                                </p>
                              ) : (
                                keyLogs.map((log) => (
                                  <div
                                    key={log.id}
                                    className="flex items-center justify-between p-2 border rounded text-sm"
                                  >
                                    <div className="flex items-center gap-2">
                                      <Badge variant={log.success ? 'default' : 'destructive'}>
                                        {log.statusCode}
                                      </Badge>
                                      <span className="font-mono">{log.method}</span>
                                      <span className="text-muted-foreground">{log.endpoint}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                      <span>{log.responseTime}ms</span>
                                      <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                                    </div>
                                  </div>
                                ))
                              )}
                            </TabsContent>

                            <TabsContent value="stats">
                              {keyStats ? (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-3 gap-4">
                                    <div className="p-4 border rounded">
                                      <p className="text-2xl">{keyStats.totalRequests.toLocaleString()}</p>
                                      <p className="text-sm text-muted-foreground">Total Requests</p>
                                    </div>
                                    <div className="p-4 border rounded">
                                      <p className="text-2xl">
                                        {keyStats.dailyStats[0]?.totalRequests || 0}
                                      </p>
                                      <p className="text-sm text-muted-foreground">Today</p>
                                    </div>
                                    <div className="p-4 border rounded">
                                      <p className="text-2xl">
                                        {keyStats.dailyStats[0]?.avgResponseTime || 0}ms
                                      </p>
                                      <p className="text-sm text-muted-foreground">Avg Response</p>
                                    </div>
                                  </div>

                                  <div>
                                    <h4 className="mb-2">Last 7 Days</h4>
                                    <div className="space-y-2">
                                      {keyStats.dailyStats.map((day: any) => (
                                        <div
                                          key={day.date}
                                          className="flex items-center justify-between p-2 border rounded text-sm"
                                        >
                                          <span>{new Date(day.date).toLocaleDateString()}</span>
                                          <div className="flex gap-4">
                                            <span className="text-green-600">
                                              ✓ {day.successRequests}
                                            </span>
                                            <span className="text-red-600">
                                              ✗ {day.errorRequests}
                                            </span>
                                            <span className="text-muted-foreground">
                                              {day.avgResponseTime}ms
                                            </span>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <div className="py-4 text-center">
                                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
                                  <p className="text-sm text-muted-foreground">Loading statistics...</p>
                                </div>
                              )}
                            </TabsContent>
                          </Tabs>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Collapsible>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
