import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Users, Plus, Edit, Trash2, Crown, Shield, UserCheck, Mail, AlertCircle, CheckCircle, Upload, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { getOrganizationId } from '../utils/organizationConfig';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'Owner' | 'Admin' | 'Manager' | 'User' | 'Viewer';
  status: 'Active' | 'Pending' | 'Inactive';
  lastLogin: string;
}

interface Organization {
  id: string;
  name: string;
  subscriptionPlan: 'Free' | 'Starter' | 'Professional' | 'Enterprise';
  maxUsers: number;
  features: string[];
  logoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  settings: {
    allowMultipleMarketplaces: boolean;
    enableAIPO: boolean;
    maxInventoryItems: number;
  };
}

export default function OrganizationManagement() {
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteFirstName, setInviteFirstName] = useState('');
  const [inviteLastName, setInviteLastName] = useState('');
  const [inviteRole, setInviteRole] = useState<string>('User');
  const [showBrandingDialog, setShowBrandingDialog] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [primaryColor, setPrimaryColor] = useState('#7cb342');
  const [secondaryColor, setSecondaryColor] = useState('#ff8c42');

  useEffect(() => {
    loadOrganization();
  }, []);

  const loadOrganization = async () => {
    try {
      setLoading(true);
      
      // Check if Supabase is configured
      if (!projectId || projectId === 'YOUR_SUPABASE_PROJECT_ID' || 
          !publicAnonKey || publicAnonKey === 'YOUR_SUPABASE_ANON_KEY') {
        console.warn('⚠️ Supabase not configured. Using demo data.');
        // Use demo data instead
        setOrganization({
          id: 'demo-org',
          name: 'Epic Global Demo',
          subscription_tier: 'Pro',
          created_at: new Date().toISOString()
        });
        setUsers([
          {
            id: 'demo-user-1',
            email: 'admin@epicglobal.com',
            first_name: 'Admin',
            last_name: 'User',
            role: 'admin'
          }
        ]);
        setLoading(false);
        return;
      }
      
      // Get organization ID from centralized config
      const orgId = getOrganizationId();
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/organizations/${orgId}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setOrganization(data.organization);
        setUsers(data.users || []);
      } else {
        // Organization doesn't exist yet - create demo one
        await createDemoOrganization();
      }
    } catch (error) {
      console.error('Error loading organization:', error);
      toast.error('Failed to load organization data');
    } finally {
      setLoading(false);
    }
  };

  const createDemoOrganization = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/organizations/create`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            name: 'Epic Global LLC',
            ownerEmail: 'admin@epicglobal.com',
            ownerFirstName: 'Admin',
            ownerLastName: 'User',
            subscriptionPlan: 'Enterprise',
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        setOrganization(data.organization);
        setUsers([data.owner]);
        toast.success('Organization created successfully!');
      }
    } catch (error) {
      console.error('Error creating organization:', error);
    }
  };

  const handleInviteUser = async () => {
    console.log('🔵 Invite button clicked!', { inviteEmail, inviteFirstName, inviteLastName, inviteRole });
    
    if (!inviteEmail) {
      toast.error('Please enter an email address');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inviteEmail)) {
      toast.error('Please enter a valid email address');
      return;
    }

    try {
      console.log('📤 Sending invitation to:', inviteEmail);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/organizations/users/invite`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            email: inviteEmail,
            firstName: inviteFirstName,
            lastName: inviteLastName,
            role: inviteRole,
          }),
        }
      );

      console.log('📥 Response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Invitation response:', data);
        
        if (data.emailSent) {
          toast.success(`Invitation email sent to ${inviteEmail}!`, {
            description: 'Check your inbox for the invitation link'
          });
        } else {
          toast.success(`User invited: ${inviteEmail}`, {
            description: '⚠️ Email not sent - Add RESEND_API_KEY to enable emails'
          });
          console.log('⚠️ Invite token (for testing):', data.inviteToken);
        }
        setShowInviteDialog(false);
        setInviteEmail('');
        setInviteFirstName('');
        setInviteLastName('');
        setInviteRole('User');
        loadOrganization(); // Reload to show new user
      } else {
        const error = await response.json();
        console.error('❌ Invitation error:', error);
        toast.error(error.hint || error.error || 'Failed to invite user');
      }
    } catch (error) {
      console.error('❌ Error inviting user:', error);
      toast.error('Failed to send invitation: ' + error.message);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to remove this user?')) {
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/organizations/users/${userId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (response.ok) {
        toast.success('User removed successfully');
        loadOrganization(); // Reload to update list
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to remove user');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to remove user');
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image file');
        return;
      }
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveBranding = async () => {
    try {
      let logoUrl = organization?.logoUrl;

      // If a new logo was uploaded, convert to base64 for storage
      if (logoFile && logoPreview) {
        logoUrl = logoPreview;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/organizations/${organization?.id}/branding`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            logoUrl,
            primaryColor,
            secondaryColor,
          }),
        }
      );

      if (response.ok) {
        toast.success('Branding updated successfully!');
        setShowBrandingDialog(false);
        loadOrganization();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to update branding');
      }
    } catch (error) {
      console.error('Error updating branding:', error);
      toast.error('Failed to update branding');
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'Owner':
        return <Crown className="h-4 w-4 text-yellow-500" />;
      case 'Admin':
        return <Shield className="h-4 w-4 text-blue-500" />;
      case 'Manager':
        return <UserCheck className="h-4 w-4 text-green-500" />;
      default:
        return <Users className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'Owner':
        return 'default';
      case 'Admin':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'Active':
        return 'default';
      case 'Pending':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!organization) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-muted-foreground">Organization not found</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Organization Info */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {organization.logoUrl && (
                <div className="w-16 h-16 rounded-lg border-2 overflow-hidden flex items-center justify-center bg-muted">
                  <img 
                    src={organization.logoUrl} 
                    alt={organization.name}
                    className="w-full h-full object-contain"
                  />
                </div>
              )}
              <div>
                <CardTitle>{organization.name}</CardTitle>
                <CardDescription>
                  {organization.subscriptionPlan} Plan • {users.length} / {organization.maxUsers} Users
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  setPrimaryColor(organization.primaryColor || '#7cb342');
                  setSecondaryColor(organization.secondaryColor || '#ff8c42');
                  setLogoPreview(organization.logoUrl || '');
                  setShowBrandingDialog(true);
                }}
              >
                <Edit className="mr-2 h-4 w-4" />
                Edit Branding
              </Button>
              <Badge variant="default">{organization.subscriptionPlan}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Max Inventory</p>
              <p className="text-2xl font-semibold">{organization.settings?.maxInventoryItems?.toLocaleString() || 'Unlimited'}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Marketplaces</p>
              <p className="text-2xl font-semibold">
                {organization.settings?.allowMultipleMarketplaces ? 'Unlimited' : '1'}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">AI Features</p>
              <p className="text-2xl font-semibold">
                {organization.settings?.enableAIPO ? (
                  <CheckCircle className="h-8 w-8 text-green-500" />
                ) : (
                  <span className="text-muted-foreground text-base">Not Available</span>
                )}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Team Members</CardTitle>
              <CardDescription>
                Manage users and their access levels
              </CardDescription>
            </div>
            <Button onClick={() => setShowInviteDialog(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Invite User
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    {getRoleIcon(user.role)}
                    <div>
                      <p className="font-medium">
                        {user.firstName} {user.lastName}
                        {user.firstName === '' && user.lastName === '' && user.email}
                      </p>
                      {(user.firstName !== '' || user.lastName !== '') && (
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      )}
                    </div>
                  </div>
                  <Badge variant={getRoleBadgeVariant(user.role)}>{user.role}</Badge>
                  <Badge variant={getStatusBadgeVariant(user.status)}>{user.status}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-sm text-muted-foreground mr-4">
                    Last login: {user.lastLogin}
                  </div>
                  {user.role !== 'Owner' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteUser(user.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Invite User Dialog */}
      <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Invite Team Member</DialogTitle>
            <DialogDescription>
              Send an invitation to join your organization
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                placeholder="user@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  placeholder="John"
                  value={inviteFirstName}
                  onChange={(e) => setInviteFirstName(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  placeholder="Doe"
                  value={inviteLastName}
                  onChange={(e) => setInviteLastName(e.target.value)}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="role">Role</Label>
              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Admin">Admin - Full access</SelectItem>
                  <SelectItem value="Manager">Manager - Can manage inventory & P.O.s</SelectItem>
                  <SelectItem value="User">User - Can edit inventory</SelectItem>
                  <SelectItem value="Viewer">Viewer - Read-only access</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="bg-muted p-3 rounded-lg">
              <p className="text-sm text-muted-foreground">
                <Mail className="inline h-4 w-4 mr-1" />
                An invitation email will be sent to <strong>{inviteEmail || 'the user'}</strong>
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" onClick={() => setShowInviteDialog(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleInviteUser} className="flex-1">
                Send Invitation
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Branding Dialog */}
      <Dialog open={showBrandingDialog} onOpenChange={setShowBrandingDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Organization Branding</DialogTitle>
            <DialogDescription>
              Customize your organization's logo and brand colors
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            {/* Logo Upload */}
            <div className="space-y-2">
              <Label>Organization Logo</Label>
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 rounded-lg border-2 border-dashed border-muted-foreground/25 flex items-center justify-center bg-muted overflow-hidden">
                  {logoPreview ? (
                    <img 
                      src={logoPreview} 
                      alt="Logo preview" 
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <ImageIcon className="h-8 w-8 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <input
                    type="file"
                    id="logo-upload"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById('logo-upload')?.click()}
                    className="w-full"
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Logo
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    PNG, JPG up to 5MB
                  </p>
                </div>
              </div>
            </div>

            {/* Color Pickers */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="primaryColor">Primary Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="primaryColor"
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-16 h-10 p-1"
                  />
                  <Input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    placeholder="#7cb342"
                    className="flex-1"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="secondaryColor">Secondary Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="secondaryColor"
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="w-16 h-10 p-1"
                  />
                  <Input
                    type="text"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    placeholder="#ff8c42"
                    className="flex-1"
                  />
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="space-y-2">
              <Label>Preview</Label>
              <div className="border rounded-lg p-4 bg-muted/30">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center"
                    style={{ 
                      background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)` 
                    }}
                  >
                    {logoPreview && (
                      <img 
                        src={logoPreview} 
                        alt="Logo" 
                        className="w-10 h-10 object-contain"
                      />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold">{organization?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      These colors will be used in loading screens
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowBrandingDialog(false);
                  setLogoFile(null);
                  setLogoPreview('');
                }} 
                className="flex-1"
              >
                Cancel
              </Button>
              <Button onClick={handleSaveBranding} className="flex-1">
                Save Branding
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
