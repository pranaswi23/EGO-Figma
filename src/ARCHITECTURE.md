# Epic Global - Architecture Overview

## Backend Structure

### Organization
- **Default Organization ID**: `org_epicglobal_main`
- All data is scoped to organizations for multi-tenancy

### Data Storage Keys

All data uses the pattern: `organization_{orgId}_{type}_{id}`

**Products:**
```
organization_org_epicglobal_main_product_{SKU}
```

**Brands:**
```
organization_org_epicglobal_main_brand_{brandId}
```

**Marketplace Accounts:**
```
marketplace_org_epicglobal_main_{marketplace}_{timestamp}
```

### API Routes

**Base URL:** `https://{projectId}.supabase.co/functions/v1/make-server-4ef460b2`

**Product Routes:**
- `GET /products` - List all products (supports pagination, brand filtering)
- `GET /products/:sku` - Get single product
- `POST /products` - Create product (auto-generates Global SKU if needed)
- `PUT /products/:sku` - Update product
- `DELETE /products/:sku` - Delete product
- `POST /products/bulk` - Bulk create/update products

**Brand Routes:**
- `GET /brands` - List all brands
- `POST /brands` - Create brand
- `PUT /brands/:brandId` - Update brand
- `DELETE /brands/:brandId` - Delete brand

**Listing Routes:**
- Managed in `listingRoutes.tsx`

**API Key Routes:**
- Managed in `apiKeyRoutes.tsx`

### Authentication

Currently using demo authentication:
- **User ID**: `user_demo_001`
- **Organization ID**: `org_epicglobal_main`
- **Role**: `Admin`

All routes have fallback to use `org_epicglobal_main` if context is not set.

### Product Hierarchy

6-level hierarchy:
1. **Global SKU** (GSKU-{BRAND}-{CATEGORY}-{SEQUENCE})
2. **Regional SKU** (per region: US, CA, MX, etc.)
3. **MFSKU** (Manufacturer SKU - for bundles/pack sizes)
4. **Marketplace** (Amazon, Walmart, eBay)
5. **Marketplace Identifier** (ASIN, Item ID, etc.)
6. **Individual SKUs** (FBA/FBM/WFS per identifier)

### Key Features

- **Auto SKU Generation**: If no SKU provided, generates Global SKU and Regional SKUs
- **Brand Auto-Creation**: Creates brand if it doesn't exist during product creation
- **Product Index**: Maintains fast-lookup index for performance
- **Pagination**: All list endpoints support pagination
- **Quick Mode**: Fast count-only queries for dashboards

## Troubleshooting

### "Backend returned 0 products!" Error

**Check the browser console logs:**
1. Look for: `📊 [Products] Fetching products for org: org_epicglobal_main`
2. Check: `📊 [Products] getByPrefix returned X entries`
3. Verify: `✅ [Products] Returning X products (total: X)`

**If getByPrefix returns 0:**
- No products exist yet - create one via Inventory → Add Product

**If getByPrefix returns entries but products is 0:**
- Products are malformed (missing required SKU field)

### Verify Product Creation

After creating a product, check console for:
1. `✅ [Products POST] Created product: {SKU}`
2. `💾 [Products POST] Saving product: {SKU}`
3. Backend logs: `organization_org_epicglobal_main_product_{SKU}`

### Common Issues

**Issue**: Products disappear after refresh  
**Solution**: Check that organizationId is `org_epicglobal_main` not `undefined` or `null`

**Issue**: Can't find product by SKU  
**Solution**: Verify the key format matches: `organization_org_epicglobal_main_product_{SKU}`

**Issue**: Products not showing in UI  
**Solution**: Ensure products have all required fields (sku, title, organizationId)
