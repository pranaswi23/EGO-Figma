# Product Variations Debugging Guide

## Issue
Product variations created in Brand Product Onboarding (`BrandProductPage.tsx`) are not appearing in the Inventory Management System (IMS).

## Root Cause Analysis

### Data Flow
```
User Creates Product with Variations
         ↓
BrandProductPage.tsx (Form)
         ↓
centralProductService.createProduct(productData)
         ↓
Backend API: POST /make-server-4ef460b2/products
         ↓
KV Store: organization_*_product_*
         ↓
SimpleInventoryTable.tsx (Display)
```

## Debugging Steps

### Step 1: Verify Variations in Form State

**Open Browser Console** and check when you add variations:

1. Go to Brand Product Onboarding
2. Open browser DevTools (F12)
3. Go to Console tab
4. Add a variation
5. Look for logs like:
```
📊 [BrandProductPage] Initializing variations from existingProduct: []
```

**What to check:**
- Are variations being added to the state?
- Check `variations` state array in React DevTools

### Step 2: Verify Variations Are Included in Save Data

When you click "Save Product", check the console for:

```
💾 [BrandProductPage] Saving product with variations: {
  variationsCount: 3,
  variations: [
    {
      id: "var-1",
      sku: "PROD-001-LG-BLU",
      name: "Large Blue",
      attributes: { Size: "Large", Color: "Blue" },
      ...
    },
    ...
  ],
  hasVariations: true
}
```

**What to check:**
- `variationsCount` should match number of variations you added
- `variations` array should contain all variation data
- `hasVariations` should be `true`

### Step 3: Verify Backend Receives Variations

Check the server logs (if you have access):

```
📦 [Products POST] Received product data: {
  sku: "GSKU-...",
  title: "My Product",
  brand: "MyBrand",
  ...
}
```

**What to check:**
- Does the backend log show `variations` in the received data?
- Is the variations array present and not `undefined`?

### Step 4: Verify Variations Are Saved to KV Store

The backend saves the product with ALL fields:

```typescript
const product = {
  ...productData,  // ← This includes variations!
  id: "prod_...",
  sku: globalSku,
  // ... other fields
};

await kv.set(`organization_${organizationId}_product_${product.sku}`, product);
```

**How to verify:**
1. After saving, open IndexedDB in browser DevTools
2. Go to Application → IndexedDB → epic-global-inventory-cache
3. Find your product by SKU
4. Check if `variations` field exists and has data

### Step 5: Verify IMS Loads Variations

In the IMS (`SimpleInventoryTable.tsx`), check console for:

```
📡 [SimpleInventoryTable] Received product update notification
✅ [Hierarchy] Loaded hierarchy data for GSKU-...
```

**What to check:**
- Does the loaded product have `variations` field?
- Is the variations array populated?

## Common Issues & Solutions

### Issue 1: Variations State Not Updating

**Symptom:** Adding variations doesn't update the UI

**Solution:**
```typescript
// In BrandProductPage.tsx
const handleAddVariation = () => {
  // ... validation ...
  
  const newVariation: ProductVariation = {
    id: `var-${Date.now()}`,
    sku: newVariationSku,
    name: newVariationName,
    attributes: attributes,
    // ...
  };
  
  setVariations(prev => [...prev, newVariation]); // ✅ Creates new array
  // NOT: variations.push(newVariation) // ❌ Mutates state
};
```

### Issue 2: Variations Not Saved to Backend

**Symptom:** Product saves but variations field is missing

**Possible causes:**
1. Variations array is empty when save is clicked
2. Variations are being set to `undefined` instead of empty array
3. Backend is filtering out the variations field

**Solution:**
```typescript
// In BrandProductPage.tsx line 398
variations: variations.length > 0 ? variations : undefined,

// Change to always include variations:
variations: variations, // ✅ Always include, even if empty
```

### Issue 3: Existing Product Not Showing Variations

**Symptom:** Created product with variations, but when editing it, variations are gone

**Solution:**
```typescript
// In BrandProductPage.tsx line 186
const [variations, setVariations] = useState<ProductVariation[]>(() => {
  console.log('📊 Initializing variations:', existingProduct?.variations);
  return existingProduct?.variations || [];
});
```

**Check:**
- Does `existingProduct` object have `variations` field?
- Is the variations data properly structured?

### Issue 4: IMS Not Displaying Variations

**Symptom:** Product has variations in database but they don't show in IMS

**Solution:**

Check the expand/collapse logic in `SimpleInventoryTable.tsx`:

```typescript
// Line 1858-1869
{((item.variations && item.variations.length > 0) || 
  (item.regionalChildren && item.regionalChildren.length > 0)) ? (
  <Button onClick={() => toggleExpand(item.id)}>
    {expandedItems.has(item.id) ? <ChevronDown /> : <ChevronRight />}
  </Button>
) : (
  <div className="w-4" />
)}
```

**What to check:**
- Does `item.variations` exist?
- Does `item.variations.length > 0` evaluate to true?
- Is the expand button showing?

## Quick Fix Checklist

- [ ] Variations array is not empty before saving
- [ ] Console logs show variations in productData
- [ ] Backend receives variations (check server logs)
- [ ] KV Store contains variations (check IndexedDB)
- [ ] IMS loads product with variations
- [ ] Expand chevron appears on parent product
- [ ] Clicking chevron shows variation rows

## Testing Script

Run this in the browser console to test variations:

```javascript
// 1. Check if product has variations in cache
const checkVariations = async () => {
  const db = await indexedDB.open('epic-global-inventory-cache', 1);
  const tx = db.transaction(['products'], 'readonly');
  const store = tx.objectStore('products');
  const allProducts = await store.getAll();
  
  console.log('Products with variations:');
  allProducts.result.forEach(product => {
    if (product.variations && product.variations.length > 0) {
      console.log(`- ${product.sku}: ${product.variations.length} variations`, product.variations);
    }
  });
};

checkVariations();
```

## Backend Verification

If you have access to the server, run this query:

```typescript
// Get all products for organization
const prefix = 'organization_org_epicglobal_main_product_';
const products = await kv.getByPrefix(prefix);

// Filter products with variations
const productsWithVariations = products.filter(entry => 
  entry.value.variations && entry.value.variations.length > 0
);

console.log('Products with variations:', productsWithVariations.length);
productsWithVariations.forEach(entry => {
  console.log(`${entry.value.sku}: ${entry.value.variations.length} variations`);
});
```

## Data Structure Reference

### Correct Variation Object
```typescript
{
  id: "var-1700000000000",
  sku: "PROD-001-LG-BLU",
  name: "Large Blue",
  attributes: {
    "Size": "Large",
    "Color": "Blue"
  },
  price: 29.99,
  quantity: 100,
  upc: "123456789012",
  images: ["https://..."],
  marketplaces: ["Amazon", "Walmart"]
}
```

### Correct Product Object with Variations
```typescript
{
  sku: "GSKU-BRAND-CAT-001",
  title: "My Product",
  brand: "MyBrand",
  price: 29.99,
  variations: [
    { id: "var-1", sku: "...", name: "...", attributes: {...} },
    { id: "var-2", sku: "...", name: "...", attributes: {...} },
  ],
  // ... other fields
}
```

## Expected Console Output (Success)

When everything works correctly, you should see:

```
📊 [BrandProductPage] Initializing variations from existingProduct: []
✏️ Adding variation...
💾 [BrandProductPage] Saving product with variations: {
  variationsCount: 2,
  variations: [...],
  hasVariations: true
}
🌐 [Central Products] Creating product in backend...
   Full product object: { ... variations: [...] ... }
📡 Backend response status: 200 OK
✅ [Central Products] Created GSKU-... everywhere
📡 [SimpleInventoryTable] Received product update notification (1 products)
🔄 [SimpleInventoryTable] Reloading hierarchies due to product updates
✅ [Hierarchy] Loaded hierarchy data for GSKU-...
```

## Still Not Working?

### Nuclear Option: Clear All Caches

```javascript
// Run in browser console
const clearEverything = async () => {
  // Clear IndexedDB
  indexedDB.deleteDatabase('epic-global-inventory-cache');
  
  // Clear localStorage
  localStorage.clear();
  
  // Reload page
  window.location.reload();
};

clearEverything();
```

Then:
1. Go to Brand Onboarding
2. Create a NEW product with variations
3. Save it
4. Go to IMS
5. Find the product
6. Click expand chevron
7. Variations should appear

### Contact Developer

If variations still don't save after all these steps, provide:

1. **Console logs** from when you save the product
2. **Network tab** showing POST /products request payload
3. **IndexedDB screenshot** showing the saved product
4. **IMS screenshot** showing the product (with/without expand button)

---

## Prevention: Best Practices

### When Creating Variations

1. **Always validate** before adding to state:
```typescript
if (!newVariationSku || !newVariationName) {
  toast.error("SKU and Name required");
  return;
}
```

2. **Use unique IDs**:
```typescript
id: `var-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
```

3. **Clone state properly**:
```typescript
setVariations(prev => [...prev, newVariation]); // ✅
```

4. **Log before saving**:
```typescript
console.log('Saving variations:', variations);
```

### When Displaying Variations

1. **Check for existence**:
```typescript
{item.variations && item.variations.length > 0 && (
  <Badge>{item.variations.length} variations</Badge>
)}
```

2. **Handle missing attributes**:
```typescript
{variation.attributes && Object.entries(variation.attributes).map(...)}
```

3. **Provide fallbacks**:
```typescript
<p>{variation.title || variation.name || 'Untitled Variation'}</p>
```

---

## Summary

The variations saving issue is likely one of:

1. **State issue**: Variations not being added to state properly
2. **Data structure issue**: Variations formatted incorrectly
3. **Backend issue**: Backend not saving variations field
4. **Cache issue**: IMS showing cached data without variations
5. **Display issue**: IMS not rendering variations that exist

Follow the debugging steps above to identify which layer has the problem, then apply the appropriate solution.
