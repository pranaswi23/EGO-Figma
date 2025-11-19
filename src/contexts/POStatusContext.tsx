import { createContext, useContext, useState, ReactNode } from 'react';

// P.O. Status type
export type POStatus = 'review' | 'financial-approval' | 'awaiting-submission' | 'sent' | 'confirmed' | 'in-transit' | 'received';

// AI P.O. Status tracking
export interface AIPOStatusItem {
  poNumber: string;
  status: POStatus;
  quantity: number;
  sku: string;
  productName: string;
}

interface POStatusContextType {
  aiPOStatus: { [sku: string]: AIPOStatusItem };
  updatePOStatus: (poNumber: string, newStatus: POStatus) => void;
  getPOStatusBySKU: (sku: string) => AIPOStatusItem | undefined;
  getPOStatusByNumber: (poNumber: string) => AIPOStatusItem | undefined;
}

const POStatusContext = createContext<POStatusContextType | undefined>(undefined);

// Initial AI P.O. Status data
const initialAIPOStatus: { [sku: string]: AIPOStatusItem } = {
  'SAMSQ65-4K': { 
    poNumber: 'PO-2025-AI-001', 
    status: 'review', 
    quantity: 138,
    sku: 'SAMSQ65-4K',
    productName: '65" UHD Samsung Television'
  },
  'WBH-PREM-001': { 
    poNumber: 'PO-2025-AI-002', 
    status: 'review', 
    quantity: 50,
    sku: 'WBH-PREM-001',
    productName: 'Wireless Bluetooth Headphones'
  },
  'FTW-HM-001': { 
    poNumber: 'PO-2025-AI-003', 
    status: 'review', 
    quantity: 300,
    sku: 'FTW-HM-001',
    productName: 'Fitness Tracker Smart Watch'
  }
};

export function POStatusProvider({ children }: { children: ReactNode }) {
  const [aiPOStatus, setAIPOStatus] = useState<{ [sku: string]: AIPOStatusItem }>(initialAIPOStatus);

  const updatePOStatus = (poNumber: string, newStatus: POStatus) => {
    setAIPOStatus(prev => {
      const updated = { ...prev };
      // Find the SKU that matches this P.O. number
      for (const [sku, poInfo] of Object.entries(updated)) {
        if (poInfo.poNumber === poNumber) {
          updated[sku] = { ...poInfo, status: newStatus };
          break;
        }
      }
      return updated;
    });
  };

  const getPOStatusBySKU = (sku: string): AIPOStatusItem | undefined => {
    return aiPOStatus[sku];
  };

  const getPOStatusByNumber = (poNumber: string): AIPOStatusItem | undefined => {
    return Object.values(aiPOStatus).find(po => po.poNumber === poNumber);
  };

  return (
    <POStatusContext.Provider value={{ aiPOStatus, updatePOStatus, getPOStatusBySKU, getPOStatusByNumber }}>
      {children}
    </POStatusContext.Provider>
  );
}

export function usePOStatus() {
  const context = useContext(POStatusContext);
  if (context === undefined) {
    throw new Error('usePOStatus must be used within a POStatusProvider');
  }
  return context;
}
