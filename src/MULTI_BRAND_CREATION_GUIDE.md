# Multi-Brand Creation Guide

## How to Add Multiple Brands

The Epic Global Brand Onboarding system now makes it easy to create and manage multiple brand profiles. Here are three ways to add new brands:

### Method 1: From the Brand List View
1. Navigate to **Brand Management** (Brand Onboarding Enhanced)
2. You'll see all your existing brands in a card grid
3. Click the **"New Brand Profile"** button in the top right
4. Fill out the brand onboarding form
5. Click **"Back to List"** when done to return to the brand list
6. Repeat to add more brands

### Method 2: While Editing a Brand (Quick Creation)
1. When viewing/editing any brand, look at the top left of the screen
2. Click **"Create Another Brand"** button (next to "Back to List")
3. Your current brand will be saved automatically
4. A new blank brand form will open immediately
5. Fill out the new brand details

### Method 3: Save & Create New (Bottom Bar)
1. While editing a brand, scroll to the bottom
2. Click **"Save & Create New"** button (next to "Save & Continue")
3. Current brand is saved
4. New blank brand form opens
5. Continue creating as many brands as needed

## Visual Guide

### Brand List View:
```
┌─────────────────────────────────────────────────┐
│ Brand Management                  [New Brand +] │
├─────────────────────────────────────────────────┤
│                                                 │
│ ℹ️  Managing Multiple Brands?                   │
│    You can create unlimited brand profiles.    │
│    Click "New Brand Profile" to add another.   │
│                                                 │
│ ┌─────────────┐  ┌─────────────┐              │
│ │   Brand A   │  │   Brand B   │              │
│ │   [Active]  │  │  [Pending]  │              │
│ └─────────────┘  └─────────────┘              │
└─────────────────────────────────────────────────┘
```

### Brand Detail View Header:
```
┌──────────────────────────────────────────────────────────┐
│ [← Back to List] │ [+ Create Another Brand] │ [Preview]  │
│ Samsung Electronics                           [Active]   │
└──────────────────────────────────────────────────────────┘
```

### Brand Detail View Footer:
```
┌──────────────────────────────────────────────────────────┐
│ [Previous Step]    [Save & Create New] [Save & Continue] │
└──────────────────────────────────────────────────────────┘
```

## Features

### Automatic Saving
- When you click "Create Another Brand" or "Save & Create New", the current brand is automatically saved
- No need to manually save before creating a new brand
- All progress is preserved

### Navigation
- **Back to List** - Returns you to see all brands without creating a new one
- **Create Another Brand** - Saves current brand and starts a new one
- **Save & Create New** - Same as above, but located at the bottom for convenience

### Brand Context Integration
- All created brands are automatically added to the global brand list
- Brands appear in the Brand Selector throughout the application
- Switch between brands in Inventory Management System (IMS)
- Products are linked to their parent brand

## Workflow Example

### Scenario: Adding 3 New Brands

1. **Start:** Click "New Brand Profile" from list view
2. **Brand 1:** Fill out "Samsung Electronics" details
3. **Quick Create:** Click "Create Another Brand" in header
4. **Brand 2:** Fill out "LG Electronics" details  
5. **Quick Create:** Click "Save & Create New" at bottom
6. **Brand 3:** Fill out "Sony Corporation" details
7. **Finish:** Click "Back to List" to see all 3 brands

Total time: ~5-10 minutes for 3 brands with basic information

## Tips & Best Practices

### Efficient Multi-Brand Creation
- Fill out basic information first (Brand Name, EIN, Contact)
- Use "Save & Create New" to quickly add multiple brands
- Return later to complete detailed sections (Products, Documents, Permissions)

### Organization
- Use clear, descriptive brand names
- Upload brand logos for easy visual identification
- Complete EIN/Tax information early for compliance

### Navigation Strategy
- Use "Back to List" when you want to review all brands
- Use "Create Another Brand" when adding multiple brands in sequence
- Use the header button for quick access, bottom button for convenience

### Brand Management
- Each brand operates independently
- Products belong to specific brands
- Team members can be assigned per-brand permissions
- Documents and compliance are tracked separately per brand

## Common Questions

### Can I edit a brand after creating it?
Yes! Click on any brand card in the list view to edit it.

### Can I delete a brand?
Yes, use the dropdown menu (⋮) on any brand card and select "Archive" or "Delete".

### How many brands can I create?
Unlimited! The system supports as many brands as you need.

### Will my brands appear in the Inventory System?
Yes, all brands automatically appear in the Brand Selector in IMS and other modules.

### Can I switch between brands while editing?
Yes, click "Back to List" then select a different brand to edit.

### What happens to unsaved changes?
When using "Create Another Brand" or "Save & Create New", your current brand is automatically saved first.

## Integration with Other Modules

### Inventory Management System (IMS)
- Use the Brand Selector to filter products by brand
- See product counts per brand
- Products are linked to their parent brand

### Product Management
- Products created in a brand automatically belong to that brand
- Products appear in IMS when their brand is selected

### Document Center
- Documents uploaded to a brand are stored separately
- Compliance documents are tracked per brand

### Team Management
- Assign employees to specific brands
- Set per-brand permissions
- Control access by brand

## Next Steps

After creating your brands:
1. Navigate to Inventory Management System (IMS)
2. Use the Brand Selector to choose a brand
3. Start adding products to each brand
4. Upload compliance documents
5. Invite team members
6. Configure marketplace connections

For more information, see:
- `MULTI_BRAND_SYSTEM_IMPLEMENTATION.md` - Technical details
- `BRAND_SYSTEM_QUICK_START.md` - User guide
