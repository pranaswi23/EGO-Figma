# Permissions Management System - API Contracts

This document defines the API contracts for the Permissions Management System. The frontend is already built with mock data - the backend team needs to implement these endpoints.

## Overview

The permissions system has a three-tier hierarchy:
1. **Epic Global Level** - What Epic decides the entire platform can do
2. **Brand Level** - What Epic allows a specific brand to access (subset of Epic permissions)
3. **Employee Level** - What permissions each employee within a brand has (subset of brand permissions)

## Data Models

### BrandPermissions
```typescript
interface BrandPermissions {
  brandId: string;
  brandName: string;
  
  // Product Data Access
  viewProducts: boolean;
  editProducts: boolean;
  viewQualityScore: boolean;
  viewCOGS: boolean;
  viewPricing: boolean;
  viewInventoryLevels: boolean;
  viewReorderPoints: boolean;
  viewSupplierInfo: boolean;
  
  // Financial Data
  viewSales: boolean;
  viewRevenue: boolean;
  viewProfit: boolean;
  viewMargins: boolean;
  viewMarketplaceFees: boolean;
  viewShippingCosts: boolean;
  
  // Marketplace Access
  viewMarketplaces: boolean;
  viewMarketplacePerformance: boolean;
  viewListingDetails: boolean;
  manageListings: boolean;
  viewAdvertising: boolean;
  manageAdvertising: boolean;
  
  // Analytics & Reports
  viewAnalytics: boolean;
  viewReports: boolean;
  exportReports: boolean;
  viewCompetitorData: boolean;
  viewForecastingData: boolean;
  viewDemandForecasting: boolean;
  
  // Purchase Orders
  viewPurchaseOrders: boolean;
  createPurchaseOrders: boolean;
  approvePurchaseOrders: boolean;
  viewPOHistory: boolean;
  viewSupplierPricing: boolean;
  
  // Warehouse & Logistics
  viewWarehouseInventory: boolean;
  manageWarehouseInventory: boolean;
  viewShipments: boolean;
  createShipments: boolean;
  viewStockTransfers: boolean;
  
  // Advanced Features
  viewKPIDashboard: boolean;
  viewBrandOnboarding: boolean;
  manageCompliance: boolean;
  viewDocuments: boolean;
  uploadDocuments: boolean;
  viewContracts: boolean;
  
  // System Access
  viewAllRegions: boolean;
  viewMultipleMarketplaces: boolean;
  accessMobileApp: boolean;
  apiAccess: boolean;
  
  // Data Export
  exportInventoryData: boolean;
  exportSalesData: boolean;
  exportFinancialData: boolean;
  bulkDownload: boolean;
  
  // Automation
  viewAutomatedPO: boolean;
  configureAutomatedPO: boolean;
  viewAIRecommendations: boolean;
  
  // Metadata
  updatedAt: string;
  updatedBy: string;
}
```

### EmployeePermissions
```typescript
interface Employee {
  id: string;
  name: string;
  email: string;
  brandId: string;
  role: string; // Template role key (e.g., 'BRAND_ADMIN', 'OPERATIONS_MANAGER')
  status: 'active' | 'inactive' | 'pending';
  joinedDate: string;
  lastActive: string;
  permissions: Record<string, boolean>; // Same keys as BrandPermissions
  createdAt: string;
  updatedAt: string;
}
```

## API Endpoints

### 1. Get Brand Permissions
**GET** `/api/brands/:brandId/permissions`

**Description:** Get the permission configuration for a specific brand (what Epic allows this brand to access)

**Response:**
```json
{
  "success": true,
  "data": {
    "brandId": "brand-123",
    "brandName": "Example Brand",
    "viewProducts": true,
    "editProducts": true,
    "viewCOGS": false,
    "viewProfit": false,
    ...
    "updatedAt": "2024-03-15T10:30:00Z",
    "updatedBy": "admin@epicglobal.com"
  }
}
```

### 2. Update Brand Permissions (Epic Admin Only)
**PUT** `/api/brands/:brandId/permissions`

**Description:** Update what permissions Epic grants to a brand

**Request Body:**
```json
{
  "permissions": {
    "viewProducts": true,
    "editProducts": true,
    "viewCOGS": false,
    ...
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Brand permissions updated successfully",
  "data": {
    "brandId": "brand-123",
    "updatedAt": "2024-03-15T10:30:00Z",
    "updatedBy": "admin@epicglobal.com"
  }
}
```

### 3. Get Employees for Brand
**GET** `/api/brands/:brandId/employees`

**Description:** Get all employees for a brand with their permissions

**Query Parameters:**
- `status` (optional): Filter by status (active, inactive, pending)
- `search` (optional): Search by name or email

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "emp-1",
      "name": "Sarah Johnson",
      "email": "sarah@brand.com",
      "brandId": "brand-123",
      "role": "BRAND_ADMIN",
      "status": "active",
      "joinedDate": "2024-01-15T00:00:00Z",
      "lastActive": "2024-03-15T09:00:00Z",
      "permissions": {
        "viewProducts": true,
        "editProducts": true,
        ...
      },
      "createdAt": "2024-01-15T00:00:00Z",
      "updatedAt": "2024-03-15T10:30:00Z"
    }
  ],
  "count": 1
}
```

### 4. Get Single Employee Permissions
**GET** `/api/brands/:brandId/employees/:employeeId`

**Description:** Get detailed permissions for a specific employee

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "emp-1",
    "name": "Sarah Johnson",
    "email": "sarah@brand.com",
    "brandId": "brand-123",
    "role": "BRAND_ADMIN",
    "status": "active",
    "permissions": {
      "viewProducts": true,
      "editProducts": true,
      ...
    },
    "brandPermissions": {
      "viewProducts": true,
      "editProducts": true,
      "viewCOGS": false,
      ...
    }
  }
}
```

**Note:** The response includes both the employee's permissions AND the brand's permission limits so the frontend can show which permissions are locked.

### 5. Update Employee Permissions
**PUT** `/api/brands/:brandId/employees/:employeeId/permissions`

**Description:** Update an employee's permissions

**Request Body:**
```json
{
  "permissions": {
    "viewProducts": true,
    "editProducts": true,
    "viewCOGS": false,
    ...
  },
  "role": "BRAND_ADMIN" // Optional: update role template
}
```

**Validation Rules:**
- Employee permissions CANNOT exceed brand permissions
- If employee has `viewCOGS: true` but brand has `viewCOGS: false`, the request should fail
- Backend should validate each permission against brand limits

**Response:**
```json
{
  "success": true,
  "message": "Employee permissions updated successfully",
  "data": {
    "id": "emp-1",
    "permissions": {...},
    "updatedAt": "2024-03-15T10:30:00Z"
  }
}
```

**Error Response (if exceeds brand limits):**
```json
{
  "success": false,
  "error": "Permission validation failed",
  "message": "Employee cannot have permissions that exceed brand limits",
  "invalidPermissions": ["viewCOGS", "viewProfit"],
  "code": "PERMISSION_EXCEEDS_BRAND_LIMIT"
}
```

### 6. Create Employee (Invite)
**POST** `/api/brands/:brandId/employees`

**Description:** Invite a new employee to the brand

**Request Body:**
```json
{
  "email": "newuser@brand.com",
  "name": "John Doe",
  "role": "OPERATIONS_MANAGER", // Optional template role
  "permissions": {
    "viewProducts": true,
    "editProducts": true,
    ...
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Employee invited successfully",
  "data": {
    "id": "emp-new",
    "email": "newuser@brand.com",
    "status": "pending",
    "inviteSentAt": "2024-03-15T10:30:00Z"
  }
}
```

### 7. Delete Employee
**DELETE** `/api/brands/:brandId/employees/:employeeId`

**Description:** Remove an employee from the brand

**Response:**
```json
{
  "success": true,
  "message": "Employee removed successfully"
}
```

### 8. Apply Permission Template
**POST** `/api/brands/:brandId/employees/:employeeId/apply-template`

**Description:** Apply a pre-defined permission template to an employee

**Request Body:**
```json
{
  "template": "OPERATIONS_MANAGER"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Template applied successfully",
  "data": {
    "id": "emp-1",
    "role": "OPERATIONS_MANAGER",
    "permissions": {...},
    "appliedPermissions": 25,
    "limitedByBrand": 3, // Number of permissions that couldn't be granted due to brand limits
    "updatedAt": "2024-03-15T10:30:00Z"
  }
}
```

## Permission Templates

The frontend includes these pre-defined role templates. Backend should store these in the database or configuration:

- **BRAND_ADMIN** - Full access to all brand features
- **BRAND_MANAGER** - Manage products, listings, campaigns
- **OPERATIONS_MANAGER** - Inventory, warehouses, fulfillment
- **MARKETING_MANAGER** - Advertising, listings, marketplace performance
- **FINANCE_MANAGER** - Financial data and reports
- **ANALYST** - View and analyze data
- **CONTENT_EDITOR** - Edit product information and listings
- **VIEWER** - Read-only access

Each template maps to a specific set of permissions (see `/components/PermissionsManagementSystem.tsx` for the full definitions).

## Authorization & Security

### Required Headers
All endpoints require:
```
Authorization: Bearer {accessToken}
```

### Permission Checks
1. **Brand Permission Endpoints**: Only Epic Global admins can modify brand permissions
2. **Employee Permission Endpoints**: Brand admins or Epic Global admins can modify employee permissions
3. **Viewing Permissions**: Employees can view their own permissions, brand admins can view all employees

### Audit Logging
All permission changes should be logged with:
- Who made the change (user ID, email)
- What changed (before/after state)
- When it changed (timestamp)
- Why it changed (optional reason/notes)

## Implementation Notes

### Permission Inheritance
```
Epic Global Permissions
    ↓ (subset of)
Brand Permissions
    ↓ (subset of)
Employee Permissions
```

An employee can NEVER have a permission that their brand doesn't have.

### Database Schema Suggestion
```sql
-- Brand permissions table
CREATE TABLE brand_permissions (
  brand_id VARCHAR PRIMARY KEY,
  permissions JSONB NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW(),
  updated_by VARCHAR
);

-- Employee permissions table
CREATE TABLE employee_permissions (
  employee_id VARCHAR PRIMARY KEY,
  brand_id VARCHAR NOT NULL REFERENCES brands(id),
  permissions JSONB NOT NULL,
  role VARCHAR,
  status VARCHAR DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Permission audit log
CREATE TABLE permission_audit_log (
  id SERIAL PRIMARY KEY,
  entity_type VARCHAR, -- 'brand' or 'employee'
  entity_id VARCHAR,
  changed_by VARCHAR,
  changes JSONB, -- Before/after state
  timestamp TIMESTAMP DEFAULT NOW()
);
```

### Caching Strategy
- Brand permissions: Cache for 5 minutes (they change infrequently)
- Employee permissions: Cache for 1 minute (may change more frequently)
- Clear cache on any permission update

## Testing

### Test Scenarios

1. **Happy Path**: Brand admin updates employee permissions within brand limits
2. **Validation**: Attempt to grant employee permission that brand doesn't have (should fail)
3. **Template Application**: Apply template and verify permissions limited by brand
4. **Cascade Updates**: Update brand permissions, verify employees don't exceed new limits
5. **Permission Checks**: Verify API endpoints respect permission settings

### Mock Data
The frontend currently uses mock data defined in `/components/PermissionsManagementSystem.tsx`. Backend should match this structure initially for consistency.

## Frontend Integration

The frontend component is already built and integrated:
- Navigate to it via: **More** menu → **Permissions Management**
- Or programmatically: `handlePageNavigation('permissions-management')`

The component will automatically call these API endpoints when:
- Tab is switched (loads brand permissions, employee list)
- Employee is selected (loads employee details)
- Save is clicked (updates permissions)
- Template is applied (applies template)

Currently it's using localStorage for mock data. Replace with actual API calls in the component's state management.
