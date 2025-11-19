# Brand Data Synchronization Documentation

## Overview
Both **BrandOnboardingEnhanced** (Epic Global's admin view) and **BrandViewOnboarding** (Brand's self-service view) now read from and write to the same backend data source, ensuring data consistency across the application.

## API Endpoints Used

### Shared Endpoints (Both Components)
- **GET** `/onboarding/brand/{brandId}` - Load a specific brand's data
- **PUT** `/onboarding/brand/{brandId}/update` - Update an existing brand
- **POST** `/onboarding/brand/create` - Create a new brand

### Epic Admin Only (BrandOnboardingEnhanced)
- **GET** `/onboarding/brands/all` - List all brands
- **DELETE** `/onboarding/brand/{brandId}` - Delete a brand
- **POST** `/onboarding/brand/{brandId}/archive` - Archive a brand
- **POST** `/onboarding/brand/{brandId}/offboard` - Initiate offboarding

### Brand Self-Service Only (BrandViewOnboarding)
- **POST** `/onboarding/brand/{brandId}/submit` - Submit brand for review

## Data Structure Mapping

### Core Brand Information (Shared)
Both components read/write these fields:

| Field | Type | Description |
|-------|------|-------------|
| `companyName` | string | Brand's company name |
| `profileImage` | string | Brand logo URL |
| `ein` | string | Employer Identification Number |
| `contactEmail` | string | Primary contact email |
| `contactPhone` | string | Primary contact phone |
| `address` | string | Business address |
| `marketplacesByCountry` | Record<string, string[]> | Marketplaces organized by country |
| `eligibleMarketplaces` | string[] | Legacy field for backward compatibility |
| `eligibleCountries` | string[] | Legacy field for backward compatibility |

### Team Members (Shared with Format Conversion)
Both components manage team members, but with different permission structures:

**BrandOnboardingEnhanced (Admin View):**
```typescript
{
  id: string;
  name: string;
  email: string;
  role: 'BRAND_ADMIN' | 'BRAND_MANAGER' | 'BRAND_EDITOR' | 'BRAND_VIEWER' | 'CUSTOM';
  permissions: BrandPermissions; // Full permissions object with detailed controls
  status: "active" | "pending" | "inactive";
  addedDate: string;
}
```

**BrandViewOnboarding (Brand View - Simplified):**
```typescript
{
  id: string;
  name: string;
  email: string;
  role: string; // Simple role name like "Admin", "Manager", "Viewer"
  permissions: string[]; // Array of permission names for simpler UI
  status: "active" | "pending" | "inactive";
  addedDate: string;
}
```

**Note:** When loading data from the backend, BrandViewOnboarding converts the complex BrandPermissions object to a simple string array for easier brand-side management. When saving, the backend handles reconciliation.

### Products (Shared)
Both components manage products with this structure:

```typescript
{
  id: string;
  name: string;
  websiteLink: string;
  mfnsku: string;
  retailPrice: number;
  images: string[];
  countries: string[];
  complianceDocs: string[];
  marketplaces: string[];
  status: "draft" | "pending" | "approved" | "rejected";
  progress: number;
}
```

### Brand Registry (Shared)
```typescript
{
  tmNumber: string;
  transparency: boolean;
  status: "pending" | "submitted" | "approved" | "not_eligible";
}
```

### Business Goals (Shared)
```typescript
{
  salesTargets: number;
  marketExpansion: string[];
  timeline: string;
}
```

### Admin-Only Fields (BrandOnboardingEnhanced)
These fields are managed only by Epic Global admins and are NOT editable by brands:

| Field | Type | Description |
|-------|------|-------------|
| `contract` | string | Contract document URL |
| `contractAddendums` | string[] | Contract addendum URLs |
| `productImages` | string[] | General product images |
| `permissions` | BrandPermissions | Brand-level permissions set by admin |
| `internalNotes` | string | Epic-only notes |
| `status` | string | Brand status (draft/active/archived/etc.) |
| `onboardingStep` | number | Current onboarding step |
| `overallProgress` | number | Overall completion percentage |
| `offboardingDetails` | object | Offboarding information if applicable |
| `createdDate` | string | Brand creation date |
| `lastModified` | string | Last modification timestamp |

## Data Flow

### When Epic Admin Updates a Brand
1. Admin edits brand in **BrandOnboardingEnhanced**
2. `updateBrand()` function called with partial updates
3. Local state updated immediately (optimistic update)
4. `PUT /onboarding/brand/{brandId}/update` called asynchronously
5. Database updated with changes
6. When brand views their data in **BrandViewOnboarding**, they see the updated information

### When Brand Updates Their Information
1. Brand edits their profile in **BrandViewOnboarding**
2. `saveBrandData()` function called
3. `PUT /onboarding/brand/{brandId}/update` called with updated data
4. Database updated with changes
5. When admin views the brand in **BrandOnboardingEnhanced**, they see the updated information

### When Brand Submits for Review
1. Brand completes onboarding in **BrandViewOnboarding**
2. `handleSubmit()` saves latest data via `saveBrandData()`
3. `POST /onboarding/brand/{brandId}/submit` called to change status
4. Admin can review submission in **BrandOnboardingEnhanced**

## Preview Functionality

### How Preview Works
1. Admin clicks "Preview Brand View" button in **BrandOnboardingEnhanced**
2. `onPreviewBrand(selectedBrand.id)` is called
3. App.tsx sets `brandPreviewContext` with the brand ID
4. Navigation switches to **BrandViewOnboarding** with `brandId` prop
5. **BrandViewOnboarding** loads the brand's actual data from the database
6. Admin sees exactly what the brand will see (with read-only restrictions applied)
7. Clicking "Back" returns to **BrandOnboardingEnhanced**

## Read-Only vs Editable Fields

### In BrandViewOnboarding (Brand's View)
- **Editable**: Company info, team members, products, brand registry, goals
- **Read-Only**: Marketplace assignments (set by Epic admin via MarketplaceCountryMatrix)
- **Hidden**: Contract, internal notes, permissions, status

### In BrandOnboardingEnhanced (Epic Admin's View)
- **Editable**: All fields including marketplaces, permissions, status, contracts
- **Full Control**: Can archive, offboard, approve, reject

## Key Implementation Details

### Auto-Save Behavior
- **BrandOnboardingEnhanced**: Updates save automatically when fields change (optimistic updates)
- **BrandViewOnboarding**: Saves when user clicks "Next" or "Save Progress"

### Data Transformation
Both components use consistent field names and structures. The `saveBrandData()` function in BrandViewOnboarding transforms data to match the BrandProfile structure used by the backend.

### Marketplace Management
- Epic admins assign marketplaces to brands via `marketplacesByCountry` in **BrandOnboardingEnhanced**
- Brands view their assigned marketplaces in **BrandViewOnboarding** (read-only via `<MarketplaceCountryMatrix readOnly={true} />`)
- Only assigned countries and marketplaces are displayed to brands

## Error Handling
- Both components log errors to console with context
- Toast notifications inform users of success/failure
- Failed saves don't break the UI (optimistic updates)

## Future Considerations
- Consider adding real-time sync using Supabase real-time subscriptions
- Add conflict resolution if both admin and brand edit simultaneously
- Add audit trail for all changes
- Consider versioning for contract and product changes
