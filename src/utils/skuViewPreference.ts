// SKU Hierarchy View Preference Manager

export type SKUViewType = 'breadcrumb' | 'tree-popover' | 'inline-tree' | 'drawer';

const STORAGE_KEY = 'epicglobal_sku_view_preference';

export const skuViewPreference = {
  get: (): SKUViewType => {
    if (typeof window === 'undefined') return 'tree-popover';
    const saved = localStorage.getItem(STORAGE_KEY);
    return (saved as SKUViewType) || 'tree-popover';
  },

  set: (viewType: SKUViewType): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, viewType);
  }
};

export const SKU_VIEW_OPTIONS = [
  {
    value: 'breadcrumb' as SKUViewType,
    label: 'Breadcrumb Navigation',
    description: 'Compact path with drill-down arrows',
    icon: 'ChevronRight'
  },
  {
    value: 'tree-popover' as SKUViewType,
    label: 'Tree Popover',
    description: 'Click to view full hierarchy tree',
    icon: 'Network'
  },
  {
    value: 'inline-tree' as SKUViewType,
    label: 'Inline Expandable Tree',
    description: 'File explorer style in table',
    icon: 'ChevronDown'
  },
  {
    value: 'drawer' as SKUViewType,
    label: 'Enhanced Drawer',
    description: 'Side panel with full details',
    icon: 'Eye'
  }
] as const;
