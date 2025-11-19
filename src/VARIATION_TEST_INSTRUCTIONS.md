# Quick Test: Product Variations

## Step-by-Step Test

### 1. Create a Product with Variations

1. **Go to Brand Onboarding** (Admin → Brand Management → Select a Brand → Add Product)

2. **Fill in basic product info**:
   - Product Name: `Test Product with Variations`
   - MFNSKU: `TEST-VAR-001`
   - Price: `29.99`

3. **Add Variations** (this section is at the TOP of the form now):
   
   **Variation 1:**
   - SKU: `TEST-VAR-001-SM-RED`
   - Name: `Small Red`
   - Add Attribute: `Size` = `Small`
   - Add Attribute: `Color` = `Red`
   - Price: `24.99`
   - Click "Add Variation"

   **Variation 2:**
   - SKU: `TEST-VAR-001-LG-BLU`
   - Name: `Large Blue`
   - Add Attribute: `Size` = `Large`
   - Add Attribute: `Color` = `Blue`
   - Price: `34.99`
   - Click "Add Variation"

4. **Verify variations appear in the list** below the add form

5. **Save the product**

6. **Check browser console** for this log:
```
💾 [BrandProductPage] Saving product with variations: {
  variationsCount: 2,
  variations: [...],
  hasVariations: true
}
```

### 2. Verify in IMS

1. **Go to Inventory Management**

2. **Search** for `Test Product with Variations` or `TEST-VAR-001`

3. **Look for:**
   - Purple badge showing "2 variations"
   - Chevron (▶) icon next to the product image

4. **Click the chevron** to expand

5. **Expected Result:**
   ```
   ▼ [Image] Test Product with Variations
     🟢 Active  📝 Live  🟣 2 variations
     
     ↳ Small Red
       Variation | Size: Small | Color: Red
       SKU: TEST-VAR-001-SM-RED | $24.99
     
     ↳ Large Blue
       Variation | Size: Large | Color: Blue
       SKU: TEST-VAR-001-LG-BLU | $34.99
   ```

### 3. Verify in Browser Storage

1. **Open DevTools** (F12)

2. **Go to Application tab** → IndexedDB → `epic-global-inventory-cache` → `products`

3. **Find your product** (search for `TEST-VAR-001` or Global SKU)

4. **Click to expand** the product object

5. **Verify `variations` array exists** and contains 2 objects

### 4. Test Edit Mode

1. **In IMS**, click **Actions (...) → Edit Product Details** on the test product

2. **Verify:**
   - Variations section shows 2 variations
   - Each variation shows correct attributes
   - Can edit variation details
   - Can add more variations

3. **Add a third variation**:
   - SKU: `TEST-VAR-001-MD-GRN`
   - Name: `Medium Green`
   - Attributes: `Size` = `Medium`, `Color` = `Green`

4. **Save**

5. **Return to IMS** and verify product now shows "3 variations"

## Expected Behavior

### ✅ SUCCESS Indicators

- [x] Variation section appears at top of form
- [x] Can add variations with SKU, name, and attributes
- [x] Variations appear in list below add form
- [x] Console shows variations being saved
- [x] Product shows purple variations badge in IMS
- [x] Chevron appears next to product image
- [x] Clicking chevron expands to show all variations
- [x] Attributes display as colored badges
- [x] Can copy variation SKU with copy button
- [x] Edit mode shows existing variations
- [x] Can add more variations in edit mode

### ❌ FAILURE Indicators (Report These)

- [ ] Variations section missing or empty
- [ ] Add Variation button does nothing
- [ ] Variations don't appear in list after adding
- [ ] Console shows `variationsCount: 0` when saving
- [ ] No variations badge appears in IMS
- [ ] No chevron appears next to product
- [ ] Clicking chevron doesn't show variations
- [ ] Edit mode shows empty variations list
- [ ] IndexedDB shows no `variations` field

## Quick Troubleshooting

### Issue: Can't Add Variations

**Check:**
1. Is SKU and Name filled in?
2. Any console errors when clicking "Add Variation"?

**Solution:**
- Fill in both SKU and Name (required fields)
- Check for duplicate SKU

### Issue: Variations Not Saving

**Check Console for:**
```
💾 [BrandProductPage] Saving product with variations
```

**If you see `variationsCount: 0`:**
- Variations weren't added to state
- Try adding variations again
- Check React DevTools for component state

**If you don't see the log:**
- Code might not have updated
- Refresh the page (hard refresh: Ctrl+Shift+R)

### Issue: Variations Not in IMS

**Check:**
1. Did you refresh IMS after saving?
2. Click the refresh button in IMS header
3. Does IndexedDB show variations?

**If IndexedDB has variations but IMS doesn't:**
- Clear IndexedDB cache (delete database in DevTools)
- Reload IMS
- Should fetch fresh data from backend

### Issue: Chevron Not Appearing

**Check:**
1. Does the product have variations in the data?
2. Check console for:
```
item.variations: [...]
```

**If variations exist but no chevron:**
- Check `SimpleInventoryTable.tsx` line 1858
- Verify condition: `item.variations && item.variations.length > 0`

## Bulk Import Test (Advanced)

### 1. Create CSV File

Create `test-variations.csv`:
```csv
sku,name,Size,Color,price,quantity,upc
TEST-BULK-001-SM-RED,Small Red,Small,Red,24.99,100,123456789012
TEST-BULK-001-MD-BLU,Medium Blue,Medium,Blue,29.99,150,123456789013
TEST-BULK-001-LG-GRN,Large Green,Large,Green,34.99,200,123456789014
```

### 2. Import Variations

1. In Brand Product Page, scroll to variations section
2. Click "Bulk Import from CSV"
3. Upload `test-variations.csv`
4. Verify 3 variations appear in list
5. Save product

### 3. Verify

- IMS shows "3 variations"
- Each variation has correct Size and Color badges
- Prices match CSV

## Report Results

If variations are NOT working, please provide:

1. **Screenshot** of variations section when adding them
2. **Console logs** (copy the full console output)
3. **Network tab**: POST /products request (copy the payload)
4. **IndexedDB**: Screenshot showing the saved product data
5. **IMS screenshot**: Product row (with or without chevron/badge)

Send to: [Your Support Contact]

---

## Next Steps After Testing

### If Test PASSED ✅

You're ready to create real products with variations! Use this workflow:

1. **Plan your variation structure**
   - What attributes? (Size, Color, Material, etc.)
   - How many combinations?
   - SKU naming convention

2. **Use templates** for common patterns
   - Size+Color for apparel
   - Pack Size for consumables
   - Flavor for food products

3. **Bulk import** for many variations
   - Prepare CSV with all combinations
   - Import all at once
   - Review and save

### If Test FAILED ❌

Follow the **VARIATION_DEBUGGING_GUIDE.md** for detailed troubleshooting steps.

Common fixes:
- Clear cache and retry
- Hard refresh browser
- Check network connectivity
- Verify backend is running

---

**Last Updated:** November 18, 2025  
**Version:** 1.0  
**Status:** Active Testing Guide
