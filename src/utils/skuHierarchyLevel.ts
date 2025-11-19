// SKU Hierarchy Level Management

export type HierarchyLevel = 'global' | 'regional' | 'mfsku' | 'marketplace';

const HIERARCHY_LEVEL_KEY = 'epicglobal_hierarchy_level';

export const hierarchyLevelPreference = {
  get: (): HierarchyLevel => {
    if (typeof window === 'undefined') return 'global';
    const saved = localStorage.getItem(HIERARCHY_LEVEL_KEY);
    return (saved as HierarchyLevel) || 'global';
  },

  set: (level: HierarchyLevel): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(HIERARCHY_LEVEL_KEY, level);
  }
};

export const HIERARCHY_LEVEL_OPTIONS = [
  {
    value: 'global' as HierarchyLevel,
    label: 'Global SKU View',
    description: 'Group by Global SKU (highest level)',
    icon: 'Globe'
  },
  {
    value: 'regional' as HierarchyLevel,
    label: 'Regional SKU View',
    description: 'Group by Regional SKU',
    icon: 'MapPin'
  },
  {
    value: 'mfsku' as HierarchyLevel,
    label: 'MFSKU View',
    description: 'Group by Manufacturer SKU',
    icon: 'Factory'
  },
  {
    value: 'marketplace' as HierarchyLevel,
    label: 'Marketplace SKU View',
    description: 'Show individual marketplace SKUs',
    icon: 'ShoppingCart'
  }
] as const;

export const getHierarchyLevelLabel = (level: HierarchyLevel): string => {
  switch (level) {
    case 'global':
      return 'Global SKU';
    case 'regional':
      return 'Regional SKU';
    case 'mfsku':
      return 'MFSKU';
    case 'marketplace':
      return 'Marketplace SKU';
    default:
      return 'Global SKU';
  }
};
