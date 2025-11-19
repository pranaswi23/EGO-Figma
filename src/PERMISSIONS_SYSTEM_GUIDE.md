# Permissions Management System - User Guide

## Overview

The Permissions Management System provides a comprehensive interface for managing brand and employee permissions in Epic Global. It follows a three-tier permission hierarchy controlled by Epic Global.

## Features

### 1. Role Templates Tab
Pre-configured permission sets for common job functions:

- **👑 Brand Administrator** - Full access to all brand features and settings
- **📊 Brand Manager** - Manage products, listings, and campaigns
- **📦 Operations Manager** - Manage inventory, warehouses, and fulfillment
- **🎯 Marketing Manager** - Manage advertising, listings, and marketplace performance
- **💰 Finance Manager** - Access to financial data and reports
- **📈 Analyst** - View and analyze data across the platform
- **✏️ Content Editor** - Edit product information and listings
- **👁️ Viewer** - Read-only access to basic information

Each template card shows:
- Permission coverage percentage
- Number of permissions granted
- Category badges (Products, Listings, Financial, etc.)
- Preview button to see detailed permissions

### 2. Employee Permissions Tab

#### List View
Browse all employees in the brand with:
- Employee avatar (initials)
- Name and email
- Role badge with icon
- Active status indicator
- Join date and last active timestamp
- Permission count summary
- "Edit Permissions" button

#### Edit View
When editing an employee's permissions:

**Quick Apply Templates**
- One-click application of role templates
- Color-coded template buttons:
  - Green for standard role templates
  - Orange for specialized job templates
- Templates automatically limited by brand permissions

**Granular Permission Toggles**
- Organized by categories (expandable/collapsible)
- Each category shows:
  - Enabled count (e.g., "3 / 10")
  - "Enable All" / "Disable All" quick actions
- Individual permission toggles with:
  - Permission name and description
  - "Sensitive" badge for confidential data
  - ⚠️ Warning icon for high-impact permissions
  - 🔒 "Brand locked" indicator for unavailable permissions

**Filters**
- "Show sensitive permissions only" toggle
- Highlights critical permissions like COGS, Profit, Financial Data

**Change Tracking**
- Blue badge showing number of unsaved changes
- "Reset Changes" to revert to saved state
- "Save Permissions" button (disabled until changes made)

### 3. Brand Restrictions Tab

View what Epic Global allows this brand to access:

- Shows brand-level permission limits set by Epic
- Organized by permission categories
- Each permission displays:
  - 🔓 Unlocked (green) - Brand has access
  - 🔒 Locked (gray) - Brand doesn't have access
- Category summary showing enabled count

## How to Use

### Accessing the System
1. Click the **More** menu in the top navigation
2. Select **Permissions Management**

Or programmatically navigate using the app router.

### Managing Employee Permissions

#### Quick Setup (Recommended)
1. Go to **Employee Permissions** tab
2. Click **Edit Permissions** on an employee
3. Click a **Role Template** button (e.g., "Operations Manager")
4. Review the applied permissions
5. Make any custom adjustments
6. Click **Save Permissions**

#### Custom Configuration
1. Go to **Employee Permissions** tab
2. Click **Edit Permissions** on an employee
3. Expand permission categories
4. Toggle individual permissions on/off
5. Use "Enable All" / "Disable All" for bulk changes
6. Click **Save Permissions**

### Understanding Permission Hierarchy

```
┌─────────────────────────────────┐
│    Epic Global Permissions      │  ← Set by Epic (not editable)
│         (Full Access)           │
└────────────┬────────────────────┘
             │ (subset of)
             ↓
┌─────────────────────────────────┐
│     Brand Permissions           │  ← Set by Epic for each brand
│  (What brand can access)        │
└────────────┬────────────────────┘
             │ (subset of)
             ↓
┌─────────────────────────────────┐
│    Employee Permissions         │  ← Set by brand admins
│ (What employee can access)      │
└─────────────────────────────────┘
```

**Key Rules:**
- Employees can NEVER have permissions their brand doesn't have
- Locked permissions (🔒) cannot be enabled for employees
- Templates are automatically limited by brand permissions

### Permission Categories

#### Product Information
- View/edit products
- Quality scores
- Pricing
- Inventory levels
- Supplier information

#### Sensitive Data (⚠️)
- Cost of Goods Sold (COGS)
- Supplier information
- Profit data
- Margins

#### Financial Data
- Sales data
- Revenue
- Marketplace fees
- Shipping costs

#### Marketplace Management
- View/manage marketplaces
- Listing management
- Advertising campaigns

#### Analytics & Reports
- Dashboards
- Reports
- Data export
- Competitor data
- Forecasting

#### Purchase Orders
- View/create P.O.s
- Approve P.O.s
- Supplier pricing

#### Warehouse & Logistics
- Inventory management
- Shipments
- Stock transfers

#### Advanced Features
- KPI dashboards
- Compliance
- Documents
- Contracts

#### System Access
- Multi-region access
- Multiple marketplaces
- Mobile app
- API access (⚠️)

#### Data Export
- Inventory export
- Sales export
- Financial export (⚠️)
- Bulk download

#### Automation & AI
- Automated P.O.
- AI recommendations
- Forecasting

## Visual Indicators

- **Green Toggle (ON)** - Permission granted
- **Gray Toggle (OFF)** - Permission not granted
- **Red "Sensitive" Badge** - Contains confidential data
- **⚠️ Yellow Warning** - High-impact permission (can incur costs or make system changes)
- **🔒 Gray Lock** - Brand-level restriction (cannot be enabled)
- **ℹ️ Blue Info** - Additional context available
- **Blue "Unsaved Changes" Badge** - Changes pending save

## Best Practices

### For Brand Administrators

1. **Use Templates First**
   - Start with a role template that matches the employee's job function
   - Customize from there if needed

2. **Apply Principle of Least Privilege**
   - Only grant permissions employees actually need
   - Review permissions periodically

3. **Protect Sensitive Data**
   - Limit access to financial data (COGS, Profit, Margins)
   - Restrict supplier information access
   - Control export permissions

4. **Document Changes**
   - Keep notes on why specific permissions were granted
   - Coordinate with Epic Global for brand permission changes

5. **Regular Audits**
   - Review employee permissions quarterly
   - Remove access for inactive employees
   - Verify new employees have appropriate access

### For Epic Global Administrators

1. **Set Appropriate Brand Limits**
   - Consider the brand's contract tier
   - Match permissions to agreed services
   - Document permission decisions

2. **Use Standard Templates**
   - Full Access - For Epic's direct management
   - Standard Partner - Most common brand setup
   - Limited Partner - Restricted brand access
   - Read Only - View-only access

3. **Monitor Usage**
   - Track which permissions brands use most
   - Identify unused permissions
   - Optimize future contracts

## Technical Details

### Frontend Implementation
- Component: `/components/PermissionsManagementSystem.tsx`
- Mock data included for all templates
- Fully functional UI with state management
- Ready for backend integration

### Backend Requirements
- See `/API_CONTRACTS.md` for complete API specifications
- Database schema suggestions included
- Validation rules defined
- Audit logging requirements specified

### Navigation Integration
- Added to App.tsx routing
- Available in InventoryHeader "More" menu
- Route: `permissions-management`

## Common Scenarios

### Scenario 1: New Operations Manager
1. Add employee via **Add Employee** button
2. Select **Operations Manager** template
3. Review applied permissions:
   - ✅ Inventory management
   - ✅ Purchase orders
   - ✅ Warehouse operations
   - ❌ Financial data (not needed)
4. Save

### Scenario 2: Temporary Financial Access
1. Edit employee permissions
2. Enable specific financial permissions:
   - `viewSales`
   - `viewRevenue`
3. Document reason in notes
4. Set reminder to revoke after project

### Scenario 3: Brand Upgrade
1. Epic admin updates brand permissions
2. Brand admin reviews new capabilities
3. Update employee permissions to leverage new features
4. Notify team of new access

### Scenario 4: Security Audit
1. Filter for sensitive permissions
2. Review who has access to:
   - COGS
   - Profit data
   - Supplier information
   - API access
3. Verify business justification
4. Revoke unnecessary access

## Troubleshooting

### Permission Won't Enable
- **Check**: Is the permission locked (🔒)?
- **Reason**: Brand doesn't have access to this permission
- **Solution**: Contact Epic Global to request brand permission upgrade

### Template Doesn't Grant All Permissions
- **Check**: Brand restriction warnings
- **Reason**: Template includes permissions brand doesn't have
- **Solution**: Normal behavior - templates auto-limit to brand permissions

### Changes Won't Save
- **Check**: Error messages
- **Common Issues**:
  - Network connection
  - Session expired
  - Validation failed
- **Solution**: Check console logs, verify permissions, retry

## Support

For assistance with the Permissions Management System:
- **Brand Permission Questions**: Contact Epic Global support
- **Employee Access Issues**: Contact your brand administrator
- **Technical Issues**: Check browser console for errors, contact Epic Global technical support

## Future Enhancements

Planned features:
- Permission change history/audit log viewer
- Bulk employee permission updates
- Permission comparison tool
- Custom role template creation
- Permission usage analytics
- Scheduled permission reviews
- Approval workflows for sensitive permissions
