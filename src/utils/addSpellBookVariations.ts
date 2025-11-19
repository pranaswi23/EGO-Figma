/**
 * Utility to add Spell Book product with Fireball variations
 * Run this once to add the product with variations
 */

import { centralProductService } from './centralProductService';
import type { CentralProduct } from './centralProductService';
import type { ProductVariation } from '../components/BrandProductPage';

export async function addSpellBookWithVariations(): Promise<{ created: boolean; updated: boolean }> {
  console.log('🔮 Adding Spell Book with Fireball variations...');
  
  try {
    // Initialize the service
    await centralProductService.initialize();
    
    // Check if spell book already exists
    const existingProducts = await centralProductService.getAllProducts();
    const existingSpellBook = existingProducts.find(p => 
      p.title?.toLowerCase().includes('spell book') && 
      p.title?.toLowerCase().includes('fireball')
    );
    
    if (existingSpellBook) {
      console.log('📖 Spell Book already exists - skipping creation');
      
      // Check if it already has variations
      if (existingSpellBook.variations && existingSpellBook.variations.length > 0) {
        console.log(`   Already has ${existingSpellBook.variations.length} variations - no action needed`);
        return { created: false, updated: false };
      }
      
      // Update with variations if missing
      console.log('   Adding variations to existing Spell Book...');
      const updatedProduct = await centralProductService.updateProduct(
        existingSpellBook.sku,
        {
          variations: [
            {
              id: `var-${Date.now()}-1`,
              sku: 'SBNF',
              name: 'Spell Book Novice - Fireball',
              attributes: {
                'Level': 'Novice',
                'Spell': 'Fireball'
              },
              price: 1,
              quantity: 100,
              images: []
            },
            {
              id: `var-${Date.now()}-2`,
              sku: 'SBAF',
              name: 'Spell Book Adept - Fireball',
              attributes: {
                'Level': 'Adept',
                'Spell': 'Fireball'
              },
              price: 10,
              quantity: 10,
              images: []
            },
            {
              id: `var-${Date.now()}-3`,
              sku: 'SBMF',
              name: 'Spell Book Master - Fireball',
              attributes: {
                'Level': 'Master',
                'Spell': 'Fireball'
              },
              price: 100,
              quantity: 1,
              images: []
            }
          ]
        }
      );
      
      console.log('✅ Updated existing Spell Book with variations:', updatedProduct.sku);
      return { created: false, updated: true };
    }
    
    // Create new Spell Book product with variations
    const spellBookProduct: CentralProduct = {
      id: `prod_${Date.now()}_spellbook`,
      sku: `GSKU-SPELLBOOK-${Date.now()}`,
      title: 'Spell Book - Fireball Collection',
      description: 'Master the art of fireball magic with our comprehensive spell book collection. Available in Novice, Adept, and Master levels.',
      brand: 'Arcane Academy',
      category: 'Books & Media',
      subcategory: 'Magic & Spells',
      price: 37, // Average of the three
      quantity: 111, // Total of all variations
      status: 'active',
      productStatus: 'live',
      images: [],
      marketplaces: ['amazon', 'walmart', 'ebay'],
      regions: ['US'],
      organizationId: 'org_epicglobal_main',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      variations: [
        {
          id: `var-${Date.now()}-1`,
          sku: 'SBNF',
          name: 'Spell Book Novice - Fireball',
          attributes: {
            'Level': 'Novice',
            'Spell': 'Fireball'
          },
          price: 1,
          quantity: 100,
          images: [],
          marketplaces: ['amazon', 'walmart', 'ebay']
        },
        {
          id: `var-${Date.now()}-2`,
          sku: 'SBAF',
          name: 'Spell Book Adept - Fireball',
          attributes: {
            'Level': 'Adept',
            'Spell': 'Fireball'
          },
          price: 10,
          quantity: 10,
          images: [],
          marketplaces: ['amazon', 'walmart', 'ebay']
        },
        {
          id: `var-${Date.now()}-3`,
          sku: 'SBMF',
          name: 'Spell Book Master - Fireball',
          attributes: {
            'Level': 'Master',
            'Spell': 'Fireball'
          },
          price: 100,
          quantity: 1,
          images: [],
          marketplaces: ['amazon', 'walmart', 'ebay']
        }
      ]
    };
    
    const createdProduct = await centralProductService.createProduct(spellBookProduct);
    console.log('✅ Created Spell Book with 3 variations:', createdProduct.sku);
    console.log('   - SBNF (Novice): $1, Qty 100');
    console.log('   - SBAF (Adept): $10, Qty 10');
    console.log('   - SBMF (Master): $100, Qty 1');
    
    return { created: true, updated: false };
    
  } catch (error) {
    console.error('❌ Error adding Spell Book:', error);
    throw error;
  }
}
