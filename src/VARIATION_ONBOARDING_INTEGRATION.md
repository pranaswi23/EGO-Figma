# Variation Integration: Onboarding → IMS

## Overview
Product variations created in the Brand Product Onboarding flow are now fully visible and manageable in the Inventory Management System (IMS).

---

## 🔄 Data Flow

### 1. **Brand Product Onboarding** (`BrandProductPage.tsx`)

**Variation Creation:**
- Users add variations with SKU, name, attributes (Size, Color, etc.)
- Variations support custom attribute key-value pairs
- Each variation can have:
  - Unique SKU
  - Name
  - Multiple attributes
  - Price (optional, inherits from parent)
  - Quantity
  - UPC/EAN
  - Images (variation-specific)
  - Marketplace assignments

**Variation Structure:**
```typescript
interface ProductVariation {
  id: string;
  sku: string;
  name: string;
  attributes: Record<string, string>; // e.g., { size: "Large", color: "Blue" }
  price?: number;
  quantity?: number;
  upc?: string;
  ean?: string;
  images?: string[];
  marketplaces?: string[];
}
```

**Save to Central Product Service:**
```typescript
await centralProductService.createProduct({
  // ... parent product fields
  variations: variations, // Array of ProductVariation objects
});
```

### 2. **Central Product Service** (`centralProductService.ts`)

**Storage:**
- Variations are stored as part of the product object
- Indexed by parent product SKU
- Synchronized across the entire application

**Subscription System:**
- Components subscribe to product updates
- Real-time sync when variations are added/updated
- Cache invalidation triggers table refresh

### 3. **IMS Display** (`SimpleInventoryTable.tsx`)

**Loading:**
```typescript
useEffect(() => {
  const unsubscribe = centralProductService.subscribe((updatedProducts) => {
    loadHierarchies(true); // Refresh with cache clear
  });
  return () => unsubscribe();
}, []);
```

**Rendering:**
- Parent SKU shows variation count badge
- Click chevron to expand and view all variations
- Each variation displays in indented child row

---

## 🎨 Visual Representation

### Parent Product Row
```
┌─────────────────────────────────────────────────────────────┐
│ ▶ [Image] Premium T-Shirt                                   │
│           🟢 Active  📝 Live  🟣 3 variations               │
│           SKU: TSHIRT-001                                    │
└─────────────────────────────────────────────────────────────┘
```

### Expanded with Variations
```
┌─────────────────────────────────────────────────────────────┐
│ ▼ [Image] Premium T-Shirt                                   │
│           🟢 Active  📝 Live  🟣 3 variations               │
│           SKU: TSHIRT-001                                    │
├─────────────────────────────────────────────────────────────┤
│   ↳ [Image] Small Blue                                      │
│             Variation | Size: Small | Color: Blue           │
│             SKU: TSHIRT-001-SM-BLU                          │
├─────────────────────────────────────────────────────────────┤
│   ↳ [Image] Medium Red                                      │
│             Variation | Size: Medium | Color: Red           │
│             SKU: TSHIRT-001-MD-RED                          │
├─────────────────────────────────────────────────────────────┤
│   ↳ [Image] Large Black                                     │
│             Variation | Size: Large | Color: Black          │
│             SKU: TSHIRT-001-LG-BLK                          │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔍 Variation Display Details

### Attribute Badges
Variations show their attributes as colored badges:
```tsx
{variation.attributes && Object.entries(variation.attributes).map(([key, value]) => (
  <Badge key={key} variant="secondary" className="text-xs">
    {key}: {value as string}
  </Badge>
))}
```

**Example Output:**
```
Size: Large  |  Color: Blue  |  Material: Cotton
```

### Images
- Variations can have their own images
- Falls back to parent product image if none specified
- Displays as thumbnail in expanded row

### Stock & Pricing
- Each variation shows its own quantity
- Price can be variation-specific or inherited from parent
- Reorder points calculated per variation

---

## 🚀 Features Available for Variations

### 1. **Individual Variation Actions**
Each variation in the expanded view supports:
- ✅ Copy SKU to clipboard
- ✅ View stock levels
- ✅ Edit quantity inline (coming soon)
- ✅ Pause/resume listing
- ✅ Schedule changes

### 2. **Variation-Specific Data**
- **Stock Management:** Track quantity per variation
- **Pricing:** Override parent price or inherit
- **Identifiers:** UPC/EAN/ASIN per variation
- **Marketplace Assignment:** List different variations on different marketplaces
- **Fulfillment Type:** FBA, FBM, WFS per variation

### 3. **Bulk Variation Import**
Variations can be imported in bulk via CSV:
```csv
sku,name,Size,Color,price,quantity,upc
TSHIRT-001-SM-BLU,Small Blue,Small,Blue,29.99,100,123456789012
TSHIRT-001-MD-RED,Medium Red,Medium,Red,29.99,150,123456789013
```

---

## 🔗 Integration Points

### From Onboarding to IMS

**Step 1: Create Product with Variations**
```typescript
// In BrandProductPage.tsx
const variations: ProductVariation[] = [
  {
    id: 'var-1',
    sku: 'PROD-001-LG-BLU',
    name: 'Large - Blue',
    attributes: { Size: 'Large', Color: 'Blue' },
    price: 29.99,
    quantity: 100,
    upc: '123456789012',
    images: ['image-url-1.jpg'],
    marketplaces: ['Amazon', 'Walmart']
  },
  // ... more variations
];

await centralProductService.createProduct({
  productName: 'Premium T-Shirt',
  mfsku: 'PROD-001',
  variations: variations, // ✅ Variations included
  // ... other fields
});
```

**Step 2: IMS Loads Product**
```typescript
// In SimpleInventoryTable.tsx
const loadHierarchies = async () => {
  const products = await centralProductService.getAllProducts();
  
  products.forEach(product => {
    // ✅ Variations automatically included in product object
    if (product.variations && product.variations.length > 0) {
      console.log(`Product ${product.mfsku} has ${product.variations.length} variations`);
    }
  });
  
  setHierarchyProducts(products);
};
```

**Step 3: User Expands Parent SKU**
```typescript
// Variation rows render automatically
{!item.isGlobalParent && expandedItems.has(item.id) && item.variations && 
  item.variations.map((variation: any) => (
    <tr key={variation.id}>
      {/* Variation details with attributes */}
      <td>
        <div className="flex gap-1">
          {Object.entries(variation.attributes).map(([key, value]) => (
            <Badge>{key}: {value}</Badge>
          ))}
        </div>
      </td>
    </tr>
  ))
}
```

---

## 💡 Use Cases

### 1. **Apparel with Size/Color Variations**
```
Parent: Classic T-Shirt (TSHIRT-001)
├─ Small/Red (TSHIRT-001-SM-RED)
├─ Small/Blue (TSHIRT-001-SM-BLU)
├─ Medium/Red (TSHIRT-001-MD-RED)
├─ Medium/Blue (TSHIRT-001-MD-BLU)
├─ Large/Red (TSHIRT-001-LG-RED)
└─ Large/Blue (TSHIRT-001-LG-BLU)
```

### 2. **Supplements with Pack Sizes**
```
Parent: Premium Protein Powder (PROTEIN-001)
├─ 1lb (PROTEIN-001-1LB)
├─ 2lb (PROTEIN-001-2LB)
└─ 5lb (PROTEIN-001-5LB)
```

### 3. **Electronics with Configurations**
```
Parent: Wireless Headphones (HEADPHONE-001)
├─ Black/64GB (HEADPHONE-001-BLK-64)
├─ Black/128GB (HEADPHONE-001-BLK-128)
├─ White/64GB (HEADPHONE-001-WHT-64)
└─ White/128GB (HEADPHONE-001-WHT-128)
```

---

## 🎯 Best Practices

### 1. **Naming Conventions**
- **Parent SKU:** Base product identifier (e.g., `TSHIRT-001`)
- **Variation SKU:** Include attribute codes (e.g., `TSHIRT-001-LG-BLU`)
- **Variation Name:** Human-readable (e.g., "Large Blue T-Shirt")

### 2. **Attribute Management**
- Use consistent attribute names across products
- Keep attribute values standardized (e.g., "Large" not "L" or "large")
- Limit to 2-3 primary attributes per variation for clarity

### 3. **Inventory Tracking**
- Track stock at variation level, not parent
- Set reorder points per variation if turnover differs
- Use variation-specific pricing when justified

### 4. **Marketplace Assignment**
- Assign variations to specific marketplaces as needed
- Some variations may perform better on certain platforms
- Track marketplace-specific variations separately

---

## 🐛 Troubleshooting

### Variations Not Showing
1. **Check Product Status:** Ensure product is "live" not "draft"
2. **Verify Variations Array:** Check that variations exist in product object
3. **Refresh Cache:** Click refresh button in IMS header
4. **Check Console:** Look for errors in browser console

### Missing Attributes
1. **Verify Onboarding:** Ensure attributes were added during creation
2. **Check Data Structure:** Attributes should be `{ key: value }` pairs
3. **Re-save Product:** Edit and re-save in Brand Product Onboarding

### Performance Issues
1. **Too Many Variations:** Consider pagination for 50+ variations
2. **Large Images:** Optimize variation images before upload
3. **Expand Selectively:** Don't expand all parents at once

---

## 📊 Variation Analytics

### Metrics to Track
- Most common attribute combinations
- Best-selling variations
- Stock-out frequency by variation
- Price variation effectiveness
- Marketplace preference by variation type

### Reporting Opportunities
- Variation performance dashboard
- Attribute popularity analysis
- Stock health by attribute (e.g., all "Large" items low stock)
- Revenue contribution by variation

---

## 🔮 Future Enhancements

### Planned Features
1. **Variation Templates:** Save common attribute sets for reuse
2. **Bulk Variation Edit:** Update multiple variations at once
3. **Variation-Specific Images:** Enhanced gallery view
4. **Smart Reordering:** ML-based reorder recommendations per variation
5. **Variation Bundles:** Create bundles from variations
6. **Marketplace-Specific Variations:** Different variations per marketplace
7. **Variation Analytics Dashboard:** Dedicated variation performance page

### API Integrations
1. **Amazon Variation Relationships:** Sync with Amazon parent-child ASINs
2. **Walmart Item Groups:** Map to Walmart item group structure
3. **eBay Multi-Variation Listings:** Create eBay multi-variation listings
4. **Shopify Variants:** Sync with Shopify product variants

---

## ✅ Validation & Testing

### Test Checklist
- [ ] Create product with 3+ variations in onboarding
- [ ] Variations appear in IMS after save
- [ ] Chevron expands to show variations
- [ ] Attribute badges display correctly
- [ ] Variation SKUs are copyable
- [ ] Stock levels show per variation
- [ ] Variation-specific prices display
- [ ] Images load correctly per variation
- [ ] Refresh updates variation data
- [ ] CSV bulk import creates variations

---

## 📝 Summary

The variation system provides a seamless flow from product creation to inventory management:

1. **Create** variations with rich attributes in Brand Onboarding
2. **Store** variations in Central Product Service
3. **Display** variations in IMS with full detail
4. **Manage** variations with individual controls
5. **Track** performance per variation

This integration enables powerful inventory management for products with multiple configurations while maintaining data consistency across the entire Epic Global platform.
