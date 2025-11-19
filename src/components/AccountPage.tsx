import { useState, useRef } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { ArrowLeft, Upload, Save, User, Mail, Phone, Building, Shield, Camera } from "lucide-react";

interface AccountPageProps {
  onBack: () => void;
}

interface UserData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  permissions: string[];
  profileImage: string;
}

const DEPARTMENTS = [
  'Inventory Management',
  'Sales & Marketing',
  'Operations',
  'Finance',
  'IT & Technology',
  'Customer Service',
  'Executive'
];

const AVAILABLE_PERMISSIONS = [
  'View Inventory',
  'Edit Inventory',
  'Delete Inventory',
  'Export Data',
  'Manage Users',
  'View Analytics',
  'Edit Listings',
  'Manage Purchase Orders',
  'Admin Access'
];

export function AccountPage({ onBack }: AccountPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [userData, setUserData] = useState<UserData>({
    firstName: 'Alex',
    lastName: 'Johnson',
    email: 'alex.johnson@epicglobal.com',
    phone: '+1 (555) 123-4567',
    department: 'Inventory Management',
    permissions: ['View Inventory', 'Edit Inventory', 'Export Data', 'View Analytics', 'Edit Listings'],
    profileImage: 'https://images.unsplash.com/photo-1758518727888-ffa196002e59?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBidXNpbmVzcyUyMHBlcnNvbiUyMHBvcnRyYWl0fGVufDF8fHx8MTc1OTQxNjE3Nnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  });

  const [tempUserData, setTempUserData] = useState<UserData>(userData);

  const handleSave = () => {
    setUserData(tempUserData);
    setIsEditing(false);
    // Here you would typically save to backend
    console.log('Saving user data:', tempUserData);
  };

  const handleCancel = () => {
    setTempUserData(userData);
    setIsEditing(false);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files[0]) {
      const url = URL.createObjectURL(files[0]);
      setTempUserData(prev => ({ ...prev, profileImage: url }));
    }
  };

  const handlePermissionToggle = (permission: string) => {
    setTempUserData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter(p => p !== permission)
        : [...prev.permissions, permission]
    }));
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Inventory
            </Button>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold">Account Settings</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <Button variant="outline" onClick={handleCancel}>
                  Cancel
                </Button>
                <Button onClick={handleSave}>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </>
            ) : (
              <Button onClick={() => setIsEditing(true)}>
                Edit Profile
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="max-w-4xl mx-auto grid grid-cols-12 gap-6">
          {/* Profile Overview */}
          <div className="col-span-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Profile Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col items-center space-y-4">
                  <div className="relative">
                    <ImageWithFallback
                      src={isEditing ? tempUserData.profileImage : userData.profileImage}
                      alt="Profile"
                      className="h-24 w-24 rounded-full object-cover border-4 border-background shadow-lg"
                    />
                    {isEditing && (
                      <Button
                        size="sm"
                        className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Camera className="h-4 w-4" />
                      </Button>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>
                  <div className="text-center">
                    <h3 className="font-semibold">
                      {isEditing ? `${tempUserData.firstName} ${tempUserData.lastName}` : `${userData.firstName} ${userData.lastName}`}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {isEditing ? tempUserData.department : userData.department}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{isEditing ? tempUserData.email : userData.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{isEditing ? tempUserData.phone : userData.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Building className="h-4 w-4 text-muted-foreground" />
                    <span>{isEditing ? tempUserData.department : userData.department}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Personal Information */}
          <div className="col-span-8 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      value={isEditing ? tempUserData.firstName : userData.firstName}
                      onChange={(e) => setTempUserData(prev => ({ ...prev, firstName: e.target.value }))}
                      disabled={!isEditing}
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={isEditing ? tempUserData.lastName : userData.lastName}
                      onChange={(e) => setTempUserData(prev => ({ ...prev, lastName: e.target.value }))}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={isEditing ? tempUserData.email : userData.email}
                    onChange={(e) => setTempUserData(prev => ({ ...prev, email: e.target.value }))}
                    disabled={!isEditing}
                  />
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={isEditing ? tempUserData.phone : userData.phone}
                    onChange={(e) => setTempUserData(prev => ({ ...prev, phone: e.target.value }))}
                    disabled={!isEditing}
                  />
                </div>

                <div>
                  <Label htmlFor="department">Department</Label>
                  {isEditing ? (
                    <Select
                      value={tempUserData.department}
                      onValueChange={(value) => setTempUserData(prev => ({ ...prev, department: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DEPARTMENTS.map(dept => (
                          <SelectItem key={dept} value={dept}>
                            {dept}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input value={userData.department} disabled />
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Permissions & Access
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    These permissions determine what you can access and modify in the system.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {AVAILABLE_PERMISSIONS.map(permission => {
                      const hasPermission = (isEditing ? tempUserData.permissions : userData.permissions).includes(permission);
                      return (
                        <Badge
                          key={permission}
                          variant={hasPermission ? "default" : "outline"}
                          className={`cursor-pointer transition-colors ${
                            isEditing ? 'hover:bg-primary/80' : ''
                          }`}
                          onClick={() => isEditing && handlePermissionToggle(permission)}
                        >
                          {permission}
                        </Badge>
                      );
                    })}
                  </div>
                  {isEditing && (
                    <p className="text-xs text-muted-foreground">
                      Click on permissions to toggle them on/off
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}