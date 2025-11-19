import { useState, useEffect } from 'react';
import EmployeePermissionsEditor from './EmployeePermissionsEditor';
import { PermissionLevel } from '../utils/permissionLevels';
import { LoadingSpinner } from './LoadingSpinner';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { BrandPermissions } from '../utils/brandPermissions';

interface EmployeePermissionsPageProps {
  brandId: string;
  employeeId: string;
  onBack: () => void;
  onSave: (permissions: Record<string, PermissionLevel>) => void;
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  permissions: Record<string, boolean>;
}

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2`;

export default function EmployeePermissionsPage({
  brandId,
  employeeId,
  onBack,
  onSave,
}: EmployeePermissionsPageProps) {
  const [teamMember, setTeamMember] = useState<TeamMember | null>(null);
  const [brandPermissions, setBrandPermissions] = useState<BrandPermissions | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch all brands to get the specific brand data
        const response = await fetch(`${API_BASE_URL}/onboarding/brands/all`, {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          const brands = data.brands || [];
          
          // Find the specific brand
          const brand = brands.find((b: any) => b.id === brandId);
          
          if (brand) {
            // Find the team member
            const member = (brand.teamMembers || []).find((m: TeamMember) => m.id === employeeId);
            if (member) {
              setTeamMember(member);
            }

            // Set brand permissions directly (they are boolean)
            if (brand.permissions) {
              setBrandPermissions(brand.permissions as BrandPermissions);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching employee/brand data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [brandId, employeeId]);

  const handleSave = async (permissions: Record<string, boolean>) => {
    if (!teamMember) return;

    try {
      // Permissions are already boolean, no conversion needed
      const booleanPermissions = permissions;

      // Fetch all brands to get the current brand data
      const fetchResponse = await fetch(`${API_BASE_URL}/onboarding/brands/all`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (fetchResponse.ok) {
        const data = await fetchResponse.json();
        const brands = data.brands || [];
        const brand = brands.find((b: any) => b.id === brandId);

        if (brand) {
          // Update the specific team member in the teamMembers array
          const updatedTeamMembers = (brand.teamMembers || []).map((m: TeamMember) =>
            m.id === employeeId
              ? { ...m, permissions: booleanPermissions }
              : m
          );

          // Update the brand with the modified team members
          const updateResponse = await fetch(`${API_BASE_URL}/onboarding/brand/${brandId}/update`, {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              teamMembers: updatedTeamMembers
            })
          });

          if (updateResponse.ok) {
            // Convert boolean permissions to PermissionLevel for callback
            const permissionLevels = Object.entries(permissions).reduce((acc, [key, value]) => {
              acc[key] = value ? 'edit' : 'none';
              return acc;
            }, {} as Record<string, PermissionLevel>);
            onSave(permissionLevels);
            onBack();
          }
        }
      }
    } catch (error) {
      console.error('Error saving permissions:', error);
    }
  };

  const handleRemove = async () => {
    try {
      // Fetch all brands to get the current brand data
      const fetchResponse = await fetch(`${API_BASE_URL}/onboarding/brands/all`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (fetchResponse.ok) {
        const data = await fetchResponse.json();
        const brands = data.brands || [];
        const brand = brands.find((b: any) => b.id === brandId);

        if (brand) {
          // Filter out the team member to remove
          const updatedTeamMembers = (brand.teamMembers || []).filter((m: TeamMember) => m.id !== employeeId);

          // Update the brand with the filtered team members
          const updateResponse = await fetch(`${API_BASE_URL}/onboarding/brand/${brandId}/update`, {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              teamMembers: updatedTeamMembers
            })
          });

          if (updateResponse.ok) {
            onBack();
          }
        }
      }
    } catch (error) {
      console.error('Error removing team member:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingSpinner />
      </div>
    );
  }

  if (!teamMember || !brandPermissions) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h2 className="text-xl mb-2">Employee Not Found</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Could not load employee data.
          </p>
          <button 
            onClick={onBack}
            className="px-4 py-2 bg-primary text-primary-foreground rounded"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen h-screen flex flex-col bg-background">
      <EmployeePermissionsEditor
        teamMember={teamMember}
        brandPermissions={brandPermissions}
        onSave={handleSave}
        onCancel={onBack}
        onRemove={handleRemove}
      />
    </div>
  );
}
