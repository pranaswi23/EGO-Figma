import BrandOnboardingEnhanced from "./BrandOnboardingEnhanced";

interface ProductUpload {
  id: string;
  name: string;
  [key: string]: any;
}

interface BrandProfile {
  id: string;
  companyName: string;
  [key: string]: any;
}

interface BrandOnboardingProps {
  onBack: () => void;
  userEmail?: string;
  onNavigate?: (page: string) => void;
  onEditEmployee?: (brandId: string, employeeId: string) => void;
  onEditProduct?: (brand: BrandProfile, product: ProductUpload | null, mode: 'add' | 'edit' | 'view') => void;
}

export function BrandOnboarding({ onBack, userEmail = 'admin@epicglobal.com', onNavigate, onEditEmployee, onEditProduct }: BrandOnboardingProps) {
  return <BrandOnboardingEnhanced onBack={onBack} onNavigate={onNavigate} onEditEmployee={onEditEmployee} onEditProduct={onEditProduct} />;
}
