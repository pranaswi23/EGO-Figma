/**
 * Seed Example Data for Brand Onboarding & Inventory
 * Creates realistic example brands, products, and images
 */

import { OnboardingBrandFull, TeamMember } from './productDataTypes';
import { projectId, publicAnonKey } from './supabase/info';

export interface ExampleProduct {
  mfrSku: string;
  title: string;
  brand: string;
  category: string;
  description: string;
  imageUrl: string;
  dimensions: { length: number; width: number; height: number };
  weight: number;
  costOfGoodsSold: number;
  msrp: number;
  upc?: string;
  color?: string;
  size?: string;
  material?: string;
}

// Example Brands
export const EXAMPLE_BRANDS: Partial<OnboardingBrandFull>[] = [
  {
    companyName: 'TechFlow Solutions',
    ein: '12-3456789',
    contactEmail: 'contact@techflow.com',
    contactPhone: '(555) 123-4567',
    address: '123 Innovation Drive, San Francisco, CA 94105',
    website: 'https://techflow.com',
    description: 'Leading manufacturer of innovative tech accessories and smart home devices. Specializing in wireless charging solutions and IoT products.',
    businessType: 'Manufacturer',
    logo: 'https://images.unsplash.com/photo-1633409361618-c73427e4e206?w=400&h=400&fit=crop',
    teamMembers: [
      {
        id: 'tm1',
        name: 'Sarah Chen',
        email: 'sarah@techflow.com',
        role: 'admin',
        permissions: []
      },
      {
        id: 'tm2',
        name: 'Mike Rodriguez',
        email: 'mike@techflow.com',
        role: 'manager',
        permissions: []
      }
    ],
    selectedMarketplaces: ['Amazon US', 'Amazon UK', 'Walmart US'],
    selectedCountries: ['United States', 'United Kingdom', 'Canada'],
    tmNumber: '88123456',
    brandRegistryStatus: 'registered',
    transparencyEnabled: true,
    salesTarget: '2500000',
    timeline: '90 days',
    expansionMarkets: ['Europe', 'North America'],
    status: 'approved',
    currentStep: 8,
    progress: 100,
    completedSteps: [1, 2, 3, 4, 5, 6, 7, 8]
  },
  {
    companyName: 'EcoLiving Brands',
    ein: '98-7654321',
    contactEmail: 'info@ecoliving.com',
    contactPhone: '(555) 987-6543',
    address: '456 Green Street, Portland, OR 97204',
    website: 'https://ecoliving.com',
    description: 'Sustainable home goods and eco-friendly lifestyle products. Committed to zero-waste packaging and carbon-neutral shipping.',
    businessType: 'Private Label',
    logo: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=400&h=400&fit=crop',
    teamMembers: [
      {
        id: 'tm3',
        name: 'Emma Thompson',
        email: 'emma@ecoliving.com',
        role: 'admin',
        permissions: []
      }
    ],
    selectedMarketplaces: ['Amazon US', 'eBay US', 'Shopify'],
    selectedCountries: ['United States'],
    tmNumber: '88234567',
    brandRegistryStatus: 'pending',
    transparencyEnabled: false,
    salesTarget: '1200000',
    timeline: '60 days',
    expansionMarkets: ['North America'],
    status: 'approved',
    currentStep: 8,
    progress: 100,
    completedSteps: [1, 2, 3, 4, 5, 6, 7, 8]
  },
  {
    companyName: 'FitLife Performance',
    ein: '45-6789012',
    contactEmail: 'hello@fitlife.com',
    contactPhone: '(555) 456-7890',
    address: '789 Athletic Way, Austin, TX 78701',
    website: 'https://fitlife-performance.com',
    description: 'Premium sports nutrition and fitness accessories. Trusted by professional athletes and fitness enthusiasts worldwide.',
    businessType: 'Manufacturer',
    logo: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop',
    teamMembers: [
      {
        id: 'tm4',
        name: 'James Wilson',
        email: 'james@fitlife.com',
        role: 'admin',
        permissions: []
      },
      {
        id: 'tm5',
        name: 'Lisa Martinez',
        email: 'lisa@fitlife.com',
        role: 'manager',
        permissions: []
      },
      {
        id: 'tm6',
        name: 'Tom Anderson',
        email: 'tom@fitlife.com',
        role: 'staff',
        permissions: []
      }
    ],
    selectedMarketplaces: ['Amazon US', 'Amazon CA', 'Walmart US'],
    selectedCountries: ['United States', 'Canada', 'Mexico'],
    tmNumber: '88345678',
    brandRegistryStatus: 'registered',
    transparencyEnabled: true,
    salesTarget: '3500000',
    timeline: '30 days',
    expansionMarkets: ['North America', 'Latin America'],
    status: 'submitted',
    currentStep: 8,
    progress: 100,
    completedSteps: [1, 2, 3, 4, 5, 6, 7, 8]
  },
  {
    companyName: 'PetPals Premium',
    ein: '67-8901234',
    contactEmail: 'support@petpals.com',
    contactPhone: '(555) 678-9012',
    address: '321 Bark Avenue, Seattle, WA 98101',
    website: 'https://petpals-premium.com',
    description: 'High-quality pet supplies and accessories. From toys to grooming products, everything your pet needs.',
    businessType: 'Wholesale',
    logo: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=400&h=400&fit=crop',
    teamMembers: [
      {
        id: 'tm7',
        name: 'Rachel Green',
        email: 'rachel@petpals.com',
        role: 'admin',
        permissions: []
      }
    ],
    selectedMarketplaces: ['Amazon US', 'Chewy'],
    selectedCountries: ['United States'],
    tmNumber: '',
    brandRegistryStatus: 'not_started',
    transparencyEnabled: false,
    salesTarget: '800000',
    timeline: '60 days',
    expansionMarkets: ['North America'],
    status: 'draft',
    currentStep: 5,
    progress: 62,
    completedSteps: [1, 2, 3, 4]
  }
];

// Example Products for each brand
export const EXAMPLE_PRODUCTS: { [brandName: string]: ExampleProduct[] } = {
  'TechFlow Solutions': [
    {
      mfrSku: 'TF-WC-001',
      title: 'Wireless Charging Pad Pro - 15W Fast Charge',
      brand: 'TechFlow Solutions',
      category: 'Electronics',
      description: 'Premium wireless charging pad with 15W fast charging capability. Compatible with all Qi-enabled devices. Features intelligent temperature control and foreign object detection.',
      imageUrl: 'https://images.unsplash.com/photo-1591290619762-c588dea08dd9?w=800&h=800&fit=crop',
      dimensions: { length: 4.5, width: 4.5, height: 0.5 },
      weight: 0.3,
      costOfGoodsSold: 12.50,
      msrp: 34.99,
      upc: '012345678901',
      color: 'Black',
      material: 'Aluminum'
    },
    {
      mfrSku: 'TF-SC-002',
      title: 'Smart Cable Organizer with LED Indicator',
      brand: 'TechFlow Solutions',
      category: 'Electronics',
      description: 'Intelligent cable management system with built-in LED indicators. Magnetic base for easy desk mounting. Holds up to 5 cables.',
      imageUrl: 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=800&h=800&fit=crop',
      dimensions: { length: 3.2, width: 3.2, height: 1.5 },
      weight: 0.2,
      costOfGoodsSold: 8.75,
      msrp: 24.99,
      upc: '012345678902',
      color: 'White',
      material: 'Silicone'
    },
    {
      mfrSku: 'TF-PB-003',
      title: '20000mAh Power Bank with Dual USB-C',
      brand: 'TechFlow Solutions',
      category: 'Electronics',
      description: 'High-capacity portable charger with dual USB-C ports supporting 65W PD charging. Perfect for laptops, tablets, and smartphones.',
      imageUrl: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800&h=800&fit=crop',
      dimensions: { length: 6.0, width: 3.0, height: 1.0 },
      weight: 0.45,
      costOfGoodsSold: 22.00,
      msrp: 59.99,
      upc: '012345678903',
      color: 'Black',
      material: 'Aluminum'
    },
    {
      mfrSku: 'TF-SH-004',
      title: 'Smart Home Hub with Voice Control',
      brand: 'TechFlow Solutions',
      category: 'Smart Home',
      description: 'Central control hub for smart home devices. Compatible with Alexa, Google Home, and Apple HomeKit. Controls up to 50 devices.',
      imageUrl: 'https://images.unsplash.com/photo-1558089687-5e5ed8c1c5b3?w=800&h=800&fit=crop',
      dimensions: { length: 4.0, width: 4.0, height: 2.5 },
      weight: 0.35,
      costOfGoodsSold: 28.00,
      msrp: 79.99,
      upc: '012345678904',
      color: 'White',
      material: 'Plastic'
    },
    {
      mfrSku: 'TF-LS-005',
      title: 'LED Smart Light Strip 16ft - RGB + White',
      brand: 'TechFlow Solutions',
      category: 'Smart Home',
      description: 'Flexible LED light strip with 16 million colors and tunable white. App-controlled with music sync feature. Easy installation with adhesive backing.',
      imageUrl: 'https://images.unsplash.com/photo-1557438159-51eec7a6c9e8?w=800&h=800&fit=crop',
      dimensions: { length: 16.0, width: 0.4, height: 0.1 },
      weight: 0.25,
      costOfGoodsSold: 15.50,
      msrp: 42.99,
      upc: '012345678905',
      color: 'RGB',
      material: 'Flexible PCB'
    }
  ],
  'EcoLiving Brands': [
    {
      mfrSku: 'ECO-BB-001',
      title: 'Bamboo Fiber Cutting Board Set - 3 Pieces',
      brand: 'EcoLiving Brands',
      category: 'Home & Kitchen',
      description: 'Sustainable bamboo cutting boards in 3 sizes. Naturally antimicrobial and gentle on knife blades. FSC certified bamboo.',
      imageUrl: 'https://images.unsplash.com/photo-1565106430482-8f6e74349ca1?w=800&h=800&fit=crop',
      dimensions: { length: 15.0, width: 11.0, height: 2.0 },
      weight: 1.2,
      costOfGoodsSold: 18.00,
      msrp: 44.99,
      upc: '098765432101',
      material: 'Bamboo'
    },
    {
      mfrSku: 'ECO-RS-002',
      title: 'Reusable Silicone Food Storage Bags - 6 Pack',
      brand: 'EcoLiving Brands',
      category: 'Home & Kitchen',
      description: 'Platinum silicone bags to replace single-use plastic. Dishwasher, microwave, and freezer safe. Includes 6 bags in assorted sizes.',
      imageUrl: 'https://images.unsplash.com/photo-1590736969955-71cc94901144?w=800&h=800&fit=crop',
      dimensions: { length: 8.5, width: 7.0, height: 2.0 },
      weight: 0.6,
      costOfGoodsSold: 12.50,
      msrp: 32.99,
      upc: '098765432102',
      color: 'Multi-color',
      material: 'Silicone'
    },
    {
      mfrSku: 'ECO-CB-003',
      title: 'Compostable Kitchen Sponges - 12 Pack',
      brand: 'EcoLiving Brands',
      category: 'Home & Kitchen',
      description: 'Plant-based sponges that break down in home compost. Effective cleaning without microplastics. Made from cellulose and coconut fibers.',
      imageUrl: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?w=800&h=800&fit=crop',
      dimensions: { length: 4.5, width: 3.0, height: 1.0 },
      weight: 0.3,
      costOfGoodsSold: 8.00,
      msrp: 19.99,
      upc: '098765432103',
      color: 'Natural',
      material: 'Cellulose'
    },
    {
      mfrSku: 'ECO-BW-004',
      title: 'Organic Beeswax Food Wraps - Assorted 5 Pack',
      brand: 'EcoLiving Brands',
      category: 'Home & Kitchen',
      description: 'Reusable alternative to plastic wrap. Made with organic cotton, beeswax, jojoba oil, and tree resin. Naturally antibacterial.',
      imageUrl: 'https://images.unsplash.com/photo-1606390629032-37c33bdc5ca9?w=800&h=800&fit=crop',
      dimensions: { length: 13.0, width: 13.0, height: 0.1 },
      weight: 0.2,
      costOfGoodsSold: 11.00,
      msrp: 28.99,
      upc: '098765432104',
      material: 'Cotton + Beeswax'
    }
  ],
  'FitLife Performance': [
    {
      mfrSku: 'FIT-WP-001',
      title: 'Premium Whey Protein Isolate - Chocolate 2lb',
      brand: 'FitLife Performance',
      category: 'Sports Nutrition',
      description: 'Ultra-pure whey protein isolate with 25g protein per serving. Grass-fed, hormone-free. Third-party tested for banned substances.',
      imageUrl: 'https://images.unsplash.com/photo-1579722821273-0f6c7df5e856?w=800&h=800&fit=crop',
      dimensions: { length: 6.0, width: 6.0, height: 8.0 },
      weight: 2.2,
      costOfGoodsSold: 18.50,
      msrp: 49.99,
      upc: '567890123401',
      color: 'Chocolate',
      size: '2lb'
    },
    {
      mfrSku: 'FIT-YM-002',
      title: 'Premium Yoga Mat - Non-Slip 6mm',
      brand: 'FitLife Performance',
      category: 'Fitness Equipment',
      description: 'Extra-thick yoga mat with superior grip. Made from eco-friendly TPE material. Includes carrying strap.',
      imageUrl: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&h=800&fit=crop',
      dimensions: { length: 72.0, width: 24.0, height: 0.25 },
      weight: 2.5,
      costOfGoodsSold: 15.00,
      msrp: 39.99,
      upc: '567890123402',
      color: 'Purple',
      material: 'TPE'
    },
    {
      mfrSku: 'FIT-RB-003',
      title: 'Resistance Band Set - 5 Levels with Door Anchor',
      brand: 'FitLife Performance',
      category: 'Fitness Equipment',
      description: 'Complete resistance training system with 5 bands (10-50 lbs). Includes door anchor, handles, and ankle straps.',
      imageUrl: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=800&h=800&fit=crop',
      dimensions: { length: 48.0, width: 5.0, height: 0.5 },
      weight: 1.8,
      costOfGoodsSold: 12.00,
      msrp: 32.99,
      upc: '567890123403',
      color: 'Multi-color',
      material: 'Latex'
    },
    {
      mfrSku: 'FIT-SB-004',
      title: 'Stainless Steel Shaker Bottle - 28oz',
      brand: 'FitLife Performance',
      category: 'Fitness Equipment',
      description: 'Double-wall insulated shaker bottle. Keeps drinks cold for 24 hours. Leak-proof lid with built-in mixer ball.',
      imageUrl: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=800&h=800&fit=crop',
      dimensions: { length: 10.0, width: 3.5, height: 3.5 },
      weight: 0.8,
      costOfGoodsSold: 9.50,
      msrp: 24.99,
      upc: '567890123404',
      color: 'Black',
      material: 'Stainless Steel'
    },
    {
      mfrSku: 'FIT-FG-005',
      title: 'Workout Gloves - Full Palm Protection',
      brand: 'FitLife Performance',
      category: 'Fitness Equipment',
      description: 'Premium gym gloves with reinforced palm padding. Breathable mesh back for comfort. Adjustable wrist wrap for support.',
      imageUrl: 'https://images.unsplash.com/photo-1527385352018-3c26dd6c3916?w=800&h=800&fit=crop',
      dimensions: { length: 9.0, width: 5.0, height: 0.5 },
      weight: 0.2,
      costOfGoodsSold: 7.00,
      msrp: 18.99,
      upc: '567890123405',
      color: 'Black',
      size: 'L',
      material: 'Leather + Mesh'
    }
  ],
  'PetPals Premium': [
    {
      mfrSku: 'PET-IT-001',
      title: 'Interactive Treat Dispensing Ball - Medium',
      brand: 'PetPals Premium',
      category: 'Pet Supplies',
      description: 'Mental stimulation toy that dispenses treats as your dog plays. Adjustable difficulty levels. Durable, non-toxic plastic.',
      imageUrl: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?w=800&h=800&fit=crop',
      dimensions: { length: 4.0, width: 4.0, height: 4.0 },
      weight: 0.4,
      costOfGoodsSold: 6.50,
      msrp: 16.99,
      upc: '234567890101',
      color: 'Blue',
      size: 'Medium'
    },
    {
      mfrSku: 'PET-GB-002',
      title: 'Self-Cleaning Slicker Brush for Dogs & Cats',
      brand: 'PetPals Premium',
      category: 'Pet Supplies',
      description: 'Professional grooming brush with retractable bristles for easy cleaning. Reduces shedding by up to 95%. Comfortable grip handle.',
      imageUrl: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=800&h=800&fit=crop',
      dimensions: { length: 7.5, width: 4.0, height: 2.0 },
      weight: 0.3,
      costOfGoodsSold: 8.00,
      msrp: 21.99,
      upc: '234567890102',
      color: 'Pink',
      material: 'Plastic + Steel'
    },
    {
      mfrSku: 'PET-CB-003',
      title: 'Orthopedic Memory Foam Pet Bed - Large',
      brand: 'PetPals Premium',
      category: 'Pet Supplies',
      description: 'Premium memory foam bed with removable, machine-washable cover. Provides joint support for senior pets. Non-slip bottom.',
      imageUrl: 'https://images.unsplash.com/photo-1615751072497-5f5169febe17?w=800&h=800&fit=crop',
      dimensions: { length: 36.0, width: 28.0, height: 4.0 },
      weight: 3.5,
      costOfGoodsSold: 28.00,
      msrp: 69.99,
      upc: '234567890103',
      color: 'Gray',
      size: 'Large',
      material: 'Memory Foam'
    }
  ]
};

/**
 * Seed brands to backend
 */
export async function seedBrands(): Promise<string[]> {
  console.log('🌱 Seeding example brands...');
  
  const brandIds: string[] = [];
  
  for (const brandData of EXAMPLE_BRANDS) {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brand/create`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(brandData)
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        brandIds.push(data.brand.id);
        console.log(`✅ Created brand: ${brandData.companyName}`);
      } else {
        console.error(`❌ Failed to create brand: ${brandData.companyName}`);
      }
    } catch (error) {
      console.error(`❌ Error creating brand ${brandData.companyName}:`, error);
    }
  }
  
  return brandIds;
}

/**
 * Seed products to staging area
 */
export async function seedProducts(brandIdMap: { [brandName: string]: string }): Promise<void> {
  console.log('🌱 Seeding example products...');
  
  for (const [brandName, products] of Object.entries(EXAMPLE_PRODUCTS)) {
    const brandId = brandIdMap[brandName];
    if (!brandId) {
      console.warn(`⚠️ No brand ID found for ${brandName}, skipping products`);
      continue;
    }
    
    for (const product of products) {
      try {
        const stagedProduct = {
          brandId,
          brandName: product.brand,
          mfrSku: product.mfrSku,
          uploadedBy: 'system-seed',
          uploadedByEmail: 'seed@epicglobal.com',
          productData: {
            title: product.title,
            category: product.category,
            subcategory: '',
            description: product.description,
            images: [product.imageUrl],
            dimensions: product.dimensions,
            weight: product.weight,
            color: product.color || '',
            size: product.size || '',
            material: product.material || '',
            costOfGoodsSold: product.costOfGoodsSold,
            msrp: product.msrp,
            certifications: [],
            upc: product.upc || ''
          }
        };
        
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/staging/create`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(stagedProduct)
          }
        );
        
        if (response.ok) {
          console.log(`✅ Created product: ${product.title}`);
        } else {
          console.error(`❌ Failed to create product: ${product.title}`);
        }
      } catch (error) {
        console.error(`❌ Error creating product ${product.title}:`, error);
      }
    }
  }
}

/**
 * Seed live brands (for approved onboardings)
 */
async function seedLiveBrands(brandIdMap: { [brandName: string]: string }): Promise<void> {
  console.log('🏢 Creating live brand records...');
  
  for (const brandData of EXAMPLE_BRANDS) {
    if (brandData.status === 'approved' && brandData.companyName) {
      const brandId = brandIdMap[brandData.companyName];
      if (!brandId) continue;
      
      try {
        // Create live brand record (simulating approval)
        const liveBrand = {
          id: brandId,
          name: brandData.companyName,
          ein: brandData.ein,
          contactEmail: brandData.contactEmail,
          contactPhone: brandData.contactPhone,
          address: brandData.address,
          website: brandData.website,
          description: brandData.description,
          logo: brandData.logo,
          status: 'Active',
          onboardingCompletedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/brands/create`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(liveBrand)
          }
        );
        
        if (response.ok) {
          console.log(`✅ Created live brand: ${brandData.companyName}`);
        }
      } catch (error) {
        console.error(`❌ Error creating live brand ${brandData.companyName}:`, error);
      }
    }
  }
}

/**
 * Seed live products (for approved brands)
 */
async function seedLiveProducts(brandIdMap: { [brandName: string]: string }): Promise<void> {
  console.log('📦 Creating live product records...');
  
  for (const [brandName, products] of Object.entries(EXAMPLE_PRODUCTS)) {
    // Only create live products for approved brands
    const brand = EXAMPLE_BRANDS.find(b => b.companyName === brandName);
    if (!brand || brand.status !== 'approved') {
      console.log(`⏭️ Skipping live products for ${brandName} (not approved)`);
      continue;
    }
    
    const brandId = brandIdMap[brandName];
    if (!brandId) continue;
    
    for (const product of products) {
      try {
        const liveProduct = {
          id: `prod_${Date.now()}_${Math.random().toString(36).substring(7)}`,
          sku: product.mfrSku,
          title: product.title,
          brand: product.brand,
          brandId,
          category: product.category,
          subcategory: '',
          description: product.description,
          images: [product.imageUrl],
          dimensions: product.dimensions,
          weight: product.weight,
          color: product.color || '',
          size: product.size || '',
          material: product.material || '',
          
          // Financial data
          costOfGoodsSold: product.costOfGoodsSold,
          averageCOGS: product.costOfGoodsSold,
          lastCOGSUpdate: new Date().toISOString(),
          msrp: product.msrp,
          
          // Inventory data (with some stock for demo)
          totalInventory: Math.floor(Math.random() * 500) + 100, // 100-600 units
          inventoryByWarehouse: [],
          inventoryValue: 0,
          reorderPoint: 50,
          reorderQuantity: 200,
          
          // Marketplace presence
          marketplaceListings: [],
          
          // Performance metrics
          salesMetrics: {
            totalRevenue: 0,
            totalOrders: 0,
            averageOrderValue: 0,
            salesGrowthRate: 0,
            last7Days: { revenue: 0, orders: 0, units: 0, averageSellingPrice: 0, totalFees: 0, netProfit: 0 },
            last30Days: { revenue: 0, orders: 0, units: 0, averageSellingPrice: 0, totalFees: 0, netProfit: 0 },
            last90Days: { revenue: 0, orders: 0, units: 0, averageSellingPrice: 0, totalFees: 0, netProfit: 0 },
            lastYear: { revenue: 0, orders: 0, units: 0, averageSellingPrice: 0, totalFees: 0, netProfit: 0 },
            grossProfit: 0,
            grossMargin: 0,
            netProfit: 0,
            netMargin: 0,
            inventoryTurnoverRate: 0,
            daysOfInventoryOnHand: 0
          },
          
          // Compliance
          certifications: [],
          complianceStatus: {
            isCompliant: true,
            requiredCertifications: [],
            obtainedCertifications: [],
            expiringCertifications: [],
            regulatoryIssues: []
          },
          qualityGrade: 'A',
          
          // Timestamps
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          
          mfrSku: product.mfrSku,
          upc: product.upc
        };
        
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/products/create`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(liveProduct)
          }
        );
        
        if (response.ok) {
          console.log(`✅ Created live product: ${product.title}`);
        }
      } catch (error) {
        console.error(`❌ Error creating live product ${product.title}:`, error);
      }
    }
  }
}

/**
 * Main seeding function
 * DISABLED: Example data seeding has been turned off for production use
 */
export async function seedAllExampleData(): Promise<void> {
  console.log('⚠️ Data seeding is disabled. Please add your own brands and products.');
  throw new Error('Example data seeding has been disabled. Please add your own data through the UI.');
  
  // ===== DISABLED CODE BELOW - Kept for reference =====
  /*
  console.log('🌱 Starting data seeding process...');
  
  // Step 1: Create onboarding brands
  const brandIds = await seedBrands();
  
  // Create map of brand name to ID
  const brandIdMap: { [brandName: string]: string } = {};
  EXAMPLE_BRANDS.forEach((brand, index) => {
    if (brand.companyName && brandIds[index]) {
      brandIdMap[brand.companyName] = brandIds[index];
    }
  });
  
  console.log('📋 Brand ID Map:', brandIdMap);
  
  // Step 2: Create staged products
  await seedProducts(brandIdMap);
  
  // Step 3: Create live brands (for approved ones)
  await seedLiveBrands(brandIdMap);
  
  // Step 4: Create live products (for approved brands)
  await seedLiveProducts(brandIdMap);
  
  console.log('✅ Data seeding complete!');
  console.log(`
📊 Summary:
- Onboarding brands created: ${brandIds.length}
- Staged products created: ${Object.values(EXAMPLE_PRODUCTS).flat().length}
- Live brands created: ${EXAMPLE_BRANDS.filter(b => b.status === 'approved').length}
- Live products created: ${
    Object.entries(EXAMPLE_PRODUCTS)
      .filter(([brandName]) => EXAMPLE_BRANDS.find(b => b.companyName === brandName && b.status === 'approved'))
      .reduce((sum, [_, products]) => sum + products.length, 0)
  }
  `);
  */
}
