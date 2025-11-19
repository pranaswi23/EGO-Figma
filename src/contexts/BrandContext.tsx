import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface BrandProfile {
  id: string;
  companyName: string;
  brandName: string;
  profileImage: string;
  ein: string;
  status: string;
  // ... other fields
}

interface BrandContextType {
  selectedBrandId: string | null;
  setSelectedBrandId: (brandId: string | null) => void;
  selectedBrand: BrandProfile | null;
  setSelectedBrand: (brand: BrandProfile | null) => void;
  brands: BrandProfile[];
  setBrands: (brands: BrandProfile[]) => void;
  refreshBrands: () => void;
  viewingAsBrandId: string | null;
  setViewingAsBrandId: (brandId: string | null) => void;
  viewingAsBrand: BrandProfile | null;
  effectiveBrand: BrandProfile | null; // The brand that should be used for permissions/data filtering
}

const BrandContext = createContext<BrandContextType | undefined>(undefined);

export function BrandProvider({ children }: { children: ReactNode }) {
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<BrandProfile | null>(null);
  const [brands, setBrands] = useState<BrandProfile[]>([]);
  const [viewingAsBrandId, setViewingAsBrandId] = useState<string | null>(null);
  const [viewingAsBrand, setViewingAsBrand] = useState<BrandProfile | null>(null);
  const [effectiveBrand, setEffectiveBrand] = useState<BrandProfile | null>(null);

  // Load brands from backend on mount (with localStorage as fallback)
  useEffect(() => {
    const loadBrandsFromBackend = async () => {
      try {
        // Import loadLiveBrands dynamically to avoid circular dependencies
        const { loadLiveBrands } = await import('../utils/inventoryService');
        const liveBrands = await loadLiveBrands(false); // Don't use cache for initial load
        
        if (liveBrands && liveBrands.length > 0) {
          setBrands(liveBrands);
          
          // Check if previously selected brand still exists
          const storedBrandId = localStorage.getItem('epic_selected_brand_id');
          if (storedBrandId) {
            const brandStillExists = liveBrands.find((b: any) => b.id === storedBrandId);
            if (brandStillExists) {
              setSelectedBrandId(storedBrandId);
              setSelectedBrand(brandStillExists);
            } else {
              // Brand was deleted, clear selection and select first available
              console.warn(`Previously selected brand ${storedBrandId} no longer exists`);
              localStorage.removeItem('epic_selected_brand_id');
              if (liveBrands.length > 0) {
                setSelectedBrandId(liveBrands[0].id);
                setSelectedBrand(liveBrands[0]);
              }
            }
          } else if (!selectedBrandId && liveBrands.length > 0) {
            // No brand selected yet, auto-select first one
            setSelectedBrandId(liveBrands[0].id);
            setSelectedBrand(liveBrands[0]);
          }
        }
      } catch (e) {
        console.error('Error loading brands from backend:', e);
        // Fallback to localStorage
        const storedBrands = localStorage.getItem('epic_brands');
        if (storedBrands) {
          try {
            const parsed = JSON.parse(storedBrands);
            setBrands(parsed);
            
            if (!selectedBrandId && parsed.length > 0) {
              setSelectedBrandId(parsed[0].id);
              setSelectedBrand(parsed[0]);
            }
          } catch (parseError) {
            console.error('Error parsing stored brands:', parseError);
          }
        }
      }
    };
    
    loadBrandsFromBackend();
  }, []);

  // Sync selectedBrand when selectedBrandId changes
  useEffect(() => {
    if (selectedBrandId) {
      const brand = brands.find(b => b.id === selectedBrandId);
      if (brand) {
        setSelectedBrand(brand);
        localStorage.setItem('epic_selected_brand_id', selectedBrandId);
      } else if (brands.length > 0) {
        // Only clear if brands have loaded - brand not found in the list means it was deleted
        console.warn(`Brand ${selectedBrandId} not found in brands list, clearing selection`);
        setSelectedBrandId(null);
        setSelectedBrand(null);
        localStorage.removeItem('epic_selected_brand_id');
      }
      // If brands.length === 0, don't do anything - brands haven't loaded yet
    } else {
      setSelectedBrand(null);
      localStorage.removeItem('epic_selected_brand_id');
    }
  }, [selectedBrandId, brands]);

  // Save brands to localStorage whenever they change
  useEffect(() => {
    if (brands.length > 0) {
      try {
        // Only store essential brand data to avoid quota issues
        const essentialBrands = brands.map(b => ({
          id: b.id,
          brandName: b.brandName,
          companyName: b.companyName,
          profileImage: b.profileImage,
          ein: b.ein,
          status: b.status
        }));
        localStorage.setItem('epic_brands', JSON.stringify(essentialBrands));
      } catch (e) {
        // Handle quota exceeded error gracefully
        if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.code === 22)) {
          console.warn('localStorage quota exceeded, clearing old data and retrying');
          try {
            // Clear the old brands data and try again with minimal data
            localStorage.removeItem('epic_brands');
            const minimalBrands = brands.map(b => ({
              id: b.id,
              brandName: b.brandName,
              ein: b.ein
            }));
            localStorage.setItem('epic_brands', JSON.stringify(minimalBrands));
          } catch (retryError) {
            console.error('Failed to save brands even after clearing:', retryError);
            // Don't throw - app can work without localStorage
          }
        } else {
          console.error('Error saving brands to localStorage:', e);
        }
      }
    }
  }, [brands]);

  // Sync viewingAsBrand when viewingAsBrandId changes
  useEffect(() => {
    if (viewingAsBrandId) {
      const brand = brands.find(b => b.id === viewingAsBrandId);
      setViewingAsBrand(brand || null);
    } else {
      setViewingAsBrand(null);
    }
  }, [viewingAsBrandId, brands]);

  // Calculate effective brand (viewingAs takes precedence over selected)
  useEffect(() => {
    setEffectiveBrand(viewingAsBrand || selectedBrand);
  }, [viewingAsBrand, selectedBrand]);

  const refreshBrands = () => {
    const storedBrands = localStorage.getItem('epic_brands');
    if (storedBrands) {
      try {
        const parsed = JSON.parse(storedBrands);
        setBrands(parsed);
      } catch (e) {
        console.error('Error refreshing brands:', e);
      }
    }
  };

  return (
    <BrandContext.Provider
      value={{
        selectedBrandId,
        setSelectedBrandId,
        selectedBrand,
        setSelectedBrand,
        brands,
        setBrands,
        refreshBrands,
        viewingAsBrandId,
        setViewingAsBrandId,
        viewingAsBrand,
        effectiveBrand,
      }}
    >
      {children}
    </BrandContext.Provider>
  );
}

export function useBrand() {
  const context = useContext(BrandContext);
  if (context === undefined) {
    throw new Error('useBrand must be used within a BrandProvider');
  }
  return context;
}