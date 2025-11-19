# Multi-Brand System - Quick Start Guide

## What's New?

Epic Global now supports managing multiple brands simultaneously! You can create multiple brand profiles, switch between them, and see products filtered by the selected brand in the Inventory Management System (IMS).

## Quick Overview

### 1. Create Multiple Brands
- Navigate to **Brand Management** (Brand Onboarding Enhanced)
- Click **"New Brand Profile"** button (top right)
- Complete the onboarding workflow
- Repeat for each brand you want to manage

### 2. Select a Brand
**In the Inventory Management System (IMS):**
- Look for the **Brand Selector** dropdown at the top of the inventory view
- Select your desired brand from the dropdown
- The IMS will automatically filter to show only that brand's products

**Brand Selector appears in:**
- Top of Inventory view (in a filter card)
- Inventory header (compact view, top right)

### 3. View Brand Information
Once a brand is selected, you'll see:
- **Brand name and logo** in the header
- **Brand status badge** (Active, Pending, etc.)
- **Product count** for that brand
- Helpful indicators throughout the interface

### 4. Add Products to a Brand
Products are automatically linked to brands when created:
- Go to **Brand Management**
- Click on a brand card to open it
- Navigate to **Product Management** tab
- Add products (they automatically belong to this brand)
- Products will appear in IMS when that brand is selected

## Visual Indicators

### Brand Selector Dropdown
```
┌─────────────────────────────────┐
│ Select Brand                    │
├─────────────────────────────────┤
│ ┌─────────────────────────────┐ │
│ │  [Select a brand...]        │ │
│ └─────────────────────────────┘ │
│ [+] Add New Brand               │
└─────────────────────────────────┘
```

### Brand Awareness Widget
```
┌──────────────────────────────────────┐
│ 🏢 Currently viewing:                │
│ [Logo] Samsung  [Active]             │
└──────────────────────────────────────┘
```

### IMS Filter Card
```
┌─────────────────────────────────────────┐
│ Select Brand                            │
│ ┌─────────────────────────────────────┐ │
│ │ [Logo] Samsung     ▼               │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ 🏢 Currently viewing: Samsung [Active]  │
│                            142 products │
└─────────────────────────────────────────┘
```

## Key Features

### Automatic Brand Filtering
- Select a brand → IMS shows only that brand's products
- Switch brands → IMS updates instantly
- No brand selected → Shows all products

### Persistent Selection
- Your brand selection is saved
- Survives page refreshes
- Remembers your preference across sessions

### Brand Statistics
In Brand Management, see:
- Total Brands
- Active Brands
- Pending Brands
- Offboarding Brands
- Archived Brands

## Common Workflows

### Workflow 1: Managing Products for Brand A
1. Navigate to IMS
2. Select "Brand A" from Brand Selector
3. View all Brand A products
4. Edit/manage products as needed
5. All changes apply to Brand A

### Workflow 2: Comparing Two Brands
1. Select "Brand A" from dropdown
2. Note product count and inventory levels
3. Select "Brand B" from dropdown
4. Compare metrics between brands

### Workflow 3: Adding New Brand with Products
1. Go to Brand Management
2. Click "New Brand Profile"
3. Complete brand onboarding
4. Add products in Product Management tab
5. Return to IMS
6. Select new brand from dropdown
7. See your new products

## Tips & Best Practices

### Organization
- Create separate brands for different product lines
- Use clear, descriptive brand names
- Upload brand logos for easy identification

### Product Management
- Always check which brand is selected before adding products
- Use the Brand Awareness Widget to confirm your context
- Products can only belong to one brand at a time

### Navigation
- Brand selection persists across different pages
- The header always shows your current brand
- You can quickly switch brands without losing your place

## Troubleshooting

### "No brands found"
- You haven't created any brands yet
- Click "New Brand Profile" to create your first brand

### "No products showing"
- The selected brand might not have any products yet
- Add products via Brand Management → Product Management
- Or select "All Brands" to see everything

### Brand selection not persisting
- Check browser localStorage is enabled
- Try refreshing the page
- Re-select your brand

## Architecture Notes (For Developers)

### Brand Context
- Global state management via React Context
- Accessible anywhere with `useBrand()` hook
- Syncs with localStorage for persistence

### Product Linking
- Products store `brandId` field
- Filtering happens at data layer
- Central Product Service manages relationships

### Components
- `BrandSelector`: Dropdown for brand selection
- `BrandAwarenessWidget`: Visual indicator of selected brand
- `BrandContext`: Global state management
- `IntegratedInventoryView`: IMS with brand filtering

## Next Steps

Now that you understand the multi-brand system, you can:
1. Create multiple brand profiles
2. Organize products by brand
3. Use brand filtering in IMS
4. Track performance per brand
5. Scale your operation across multiple brands

For detailed technical documentation, see `MULTI_BRAND_SYSTEM_IMPLEMENTATION.md`.
