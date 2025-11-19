# Inline Editing Implementation Guide

## ✅ Completed
1. Created `/components/InlineEditableField.tsx` - A reusable inline editing component
2. Added import to SimpleInventoryTable.tsx
3. Added `handleFieldUpdate` function to SimpleInventoryTable.tsx

## 🔧 Manual Edits Required

Due to whitespace/indentation encoding issues, please manually apply the following changes to `/components/SimpleInventoryTable.tsx`:

### 1. Product Title (Line ~1569)
**Find:**
```tsx
<p className="text-xs max-w-[180px] truncate leading-tight">{item.title}</p>
```

**Replace with:**
```tsx
<div className="max-w-[180px]">
  <InlineEditableField
    value={item.title}
    onSave={(newValue) => handleFieldUpdate(item, 'title', newValue)}
    className="text-xs truncate leading-tight"
    placeholder="Product Title"
    maxLength={200}
  />
</div>
```

### 2. Current Stock Quantity (Line ~1867)
**Find:**
```tsx
<p className="text-xs">{item.quantity}</p>
```

**Replace with:**
```tsx
<InlineEditableField
  value={item.quantity}
  onSave={(newValue) => handleFieldUpdate(item, 'quantity', newValue)}
  type="number"
  className="text-xs"
  minWidth="40px"
/>
```

### 3. Reorder Point (Line ~1923)
**Find:**
```tsx
<span className="ml-1 font-medium">{item.reorderPoint}</span>
```

**Replace with:**
```tsx
<InlineEditableField
  value={item.reorderPoint}
  onSave={(newValue) => handleFieldUpdate(item, 'reorderPoint', newValue)}
  type="number"
  className="ml-1 font-medium inline"
  minWidth="40px"
/>
```

### 4. Reorder Quantity (Line ~1926)
**Find:**
```tsx
Order qty: {item.reorderQuantity}
```

**Replace with:**
```tsx
Order qty: <InlineEditableField
  value={item.reorderQuantity}
  onSave={(newValue) => handleFieldUpdate(item, 'reorderQuantity', newValue)}
  type="number"
  className="inline"
  minWidth="40px"
/>
```

### 5. Case Quantity (Line ~2018)
**Find:**
```tsx
<div className="text-xs">{item.caseQuantity}</div>
```

**Replace with:**
```tsx
<InlineEditableField
  value={item.caseQuantity}
  onSave={(newValue) => handleFieldUpdate(item, 'caseQuantity', newValue)}
  type="number"
  className="text-xs"
  minWidth="40px"
/>
```

### 6. Price (Line ~2024)
**Find:**
```tsx
<p className="text-xs">${item.price.toFixed(2)}</p>
```

**Replace with:**
```tsx
<div className="text-xs flex items-center">
  $<InlineEditableField
    value={item.price}
    onSave={(newValue) => handleFieldUpdate(item, 'price', newValue)}
    type="price"
    displayFormatter={(val) => Number(val).toFixed(2)}
    minWidth="50px"
  />
</div>
```

### 7. COGS (Line ~2025)
**Find:**
```tsx
<p className="text-[10px] text-muted-foreground">${item.cogs?.toFixed(2) || 'N/A'}</p>
```

**Replace with:**
```tsx
<div className="text-[10px] text-muted-foreground flex items-center">
  $<InlineEditableField
    value={item.cogs}
    onSave={(newValue) => handleFieldUpdate(item, 'cogs', newValue)}
    type="price"
    placeholder="N/A"
    displayFormatter={(val) => val ? Number(val).toFixed(2) : 'N/A'}
    minWidth="50px"
  />
</div>
```

### 8. Supplier (Line ~2031)
**Find:**
```tsx
<p className="text-xs truncate">{item.supplier || 'ABC Trading'}</p>
```

**Replace with:**
```tsx
<InlineEditableField
  value={item.supplier}
  onSave={(newValue) => handleFieldUpdate(item, 'supplier', newValue)}
  className="text-xs truncate"
  placeholder="ABC Trading"
  maxLength={100}
/>
```

### 9. Lead Time (Line ~2036)
**Find:**
```tsx
<span className="text-xs">{item.leadTime || '35'}d</span>
```

**Replace with:**
```tsx
<span className="text-xs">
  <InlineEditableField
    value={item.leadTime}
    onSave={(newValue) => handleFieldUpdate(item, 'leadTime', newValue)}
    type="number"
    className="inline"
    minWidth="30px"
    placeholder="35"
  />d
</span>
```

### 10. Min Order Qty (Line ~2041)
**Find:**
```tsx
<span className="text-xs">{item.minOrderQty || '500'}</span>
```

**Replace with:**
```tsx
<InlineEditableField
  value={item.minOrderQty}
  onSave={(newValue) => handleFieldUpdate(item, 'minOrderQty', newValue)}
  type="number"
  className="text-xs"
  minWidth="40px"
  placeholder="500"
/>
```

## 🎯 How It Works

1. **Click to Edit**: Users can click on any editable field to enter edit mode
2. **Visual Feedback**: Hover shows an edit icon, editing shows save/cancel buttons
3. **Validation**: Number fields validate input, with error messages for invalid data
4. **Save**: Click checkmark or press Enter to save
5. **Cancel**: Click X or press Escape to cancel
6. **Auto-refresh**: After saving, the table automatically refreshes via Central Product Service subscription

## 🔑 Key Features

- **Single Source of Truth**: All updates go through `centralProductService`
- **Optimistic UI**: Immediate feedback with loading states
- **Error Handling**: Shows inline error messages if save fails
- **Keyboard Shortcuts**: Enter to save, Escape to cancel
- **Type Safety**: Different input types for text, numbers, and prices
- **Custom Formatting**: Display formatters for prices (2 decimals)
- **Flexible Styling**: Inherits parent styles while maintaining edit affordance

## 📝 Notes

- The `handleFieldUpdate` function is already added to SimpleInventoryTable.tsx
- It updates via Central Product Service and shows toast notifications
- The table auto-refreshes after updates via the existing subscription system
- Each field can have custom validation, formatters, and placeholders
