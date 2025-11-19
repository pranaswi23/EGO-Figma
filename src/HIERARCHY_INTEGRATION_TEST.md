# Testing Guide: Hierarchy Data Integration

## How to Test the Fix

### Test 1: Create New Product with Hierarchy
1. **Go to Brand Onboarding** (`/brands` or Admin Console)
2. **Select a brand** or create a new one
3. **Click "Add Product Hierarchy"** or edit an existing product
4. **Fill in the Product Hierarchy Editor**:
   - Global SKU: `TEST-GLOBAL-001`
   - Product Title: `Test Product`
   - Brand: Select your brand
   - Add Regional SKU (e.g., `TEST-US-001` for US region)
   - Add MFSKU (e.g., `TEST-MF-001`)
   - Add Marketplace (Amazon ASIN: `B08TESTSKU`)
   - Add Marketplace SKUs (FBA: `TEST-FBA-001`)
5. **Click "Save Hierarchy"**
6. **Navigate to Inventory View** (`/inventory`)
7. **Find the product** (TEST-GLOBAL-001)
8. **Click the Network icon** (always visible now)
9. **Verify**: You should see the complete 6-level hierarchy tree

### Test 2: Edit Existing Product Hierarchy
1. **Go to Inventory View**
2. **Find an existing product** that was created during onboarding
3. **Open Brand Onboarding** in another tab
4. **Edit the product's hierarchy** through the hierarchy editor
5. **Add new marketplace SKUs** or regional variations
6. **Save the hierarchy**
7. **Return to Inventory View** and refresh
8. **Click the Network icon** on the same product
9. **Verify**: Updated hierarchy data should be displayed

### Test 3: Product Created Without Hierarchy
1. **Find a product** that doesn't have hierarchy data yet
2. **Click the Network icon**
3. **Verify**: You should see the message:
   > "No hierarchy data available. Use the Product Hierarchy Editor to create a full 6-level hierarchy for this product."
4. **Go to Brand Onboarding** and create hierarchy for this product
5. **Return to Inventory** and verify hierarchy now appears

## Expected Console Logs

When saving a hierarchy, you should see:

```
🌐 [Central Products] Updating TEST-GLOBAL-001 in backend... { _hierarchyData: {...} }
✅ Attached hierarchy data to product: TEST-GLOBAL-001
✅ [Central Products] Updated TEST-GLOBAL-001 everywhere
Product hierarchy saved successfully!
```

When loading inventory with hierarchy data:

```
📦 [Inventory Service] Loading products from Central Repository...
✅ [Inventory Service] Loaded X products from Central Repository
```

## Troubleshooting

### Hierarchy Data Not Showing
**Symptom**: Network icon shows "No hierarchy data available"

**Possible Causes**:
1. Product was created before the fix
2. Hierarchy was saved but product doesn't exist
3. SKU mismatch between product and hierarchy

**Solution**:
1. Open Product Hierarchy Editor for that SKU
2. Click "Save Hierarchy" again (this will attach the data)
3. Refresh inventory view

### Product Not Found Error
**Symptom**: Console shows "Product not found for hierarchy SKU"

**Cause**: Hierarchy was created but no product exists with that Global SKU

**Solution**:
1. Ensure the product exists in Central Product Service
2. Check that the SKU in hierarchy matches the product's SKU exactly
3. Create the product first, then create its hierarchy

### Data Sync Issues
**Symptom**: Hierarchy shows in one browser tab but not another

**Cause**: IndexedDB cache not updated

**Solution**:
1. Hard refresh the page (Ctrl+Shift+R or Cmd+Shift+R)
2. Clear IndexedDB cache in browser DevTools
3. Restart the application

## API Contract (For Backend Team)

When the backend is implemented, the `_hierarchyData` field should:

### Structure
```typescript
interface Product {
  sku: string;
  title: string;
  // ... other product fields ...
  
  _hierarchyData?: {
    id: string;
    sku: string;  // Same as product.sku
    title: string;
    brand: string;
    description?: string;
    mainImage?: string;
    totalQuantity: number;
    regionalSkus: Array<{
      id: string;
      sku: string;  // MFSKU
      title: string;
      region?: string;
      packSize?: string;
      bundleType?: string;
      quantity: number;
      marketplaceIds: Array<{
        id: string;
        marketplace: 'Amazon' | 'Walmart' | 'eBay';
        marketplaceId: string;  // ASIN, Item ID, etc.
        title: string;
        status: 'Active' | 'Inactive';
        marketplaceSkus: Array<{
          id: string;
          sku: string;
          fulfillmentType: 'FBA' | 'FBM' | 'WFS';
          quantity: number;
          price: number;
        }>;
      }>;
    }>;
    updatedAt: string;
    metadata?: Record<string, any>;
  };
}
```

### Backend Requirements
1. **Store** `_hierarchyData` field with product in KV store
2. **Update** `_hierarchyData` when hierarchy changes
3. **Return** `_hierarchyData` when fetching products
4. **Validate** that hierarchy.sku matches product.sku
5. **Handle** products without hierarchies (field can be undefined)

## Success Criteria

✅ Products created through hierarchy editor show full hierarchy tree
✅ Network icon is always visible (no hover required)
✅ Hierarchy data persists across page refreshes
✅ Multiple marketplace SKUs display correctly
✅ Regional variations show with proper badges
✅ Bundle types and pack sizes are visible
✅ Error message is helpful when no hierarchy exists
✅ Updates to hierarchy reflect immediately in inventory view
