// Translation utilities for multi-language marketplace listings

export interface Language {
  code: string;
  name: string;
  nativeName: string;
  direction: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English', direction: 'ltr' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', direction: 'ltr' },
  { code: 'fr', name: 'French', nativeName: 'Français', direction: 'ltr' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', direction: 'ltr' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', direction: 'ltr' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', direction: 'ltr' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', direction: 'ltr' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', direction: 'ltr' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', direction: 'ltr' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', direction: 'rtl' },
  { code: 'zh', name: 'Chinese (Simplified)', nativeName: '简体中文', direction: 'ltr' },
  { code: 'zh-TW', name: 'Chinese (Traditional)', nativeName: '繁體中文', direction: 'ltr' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', direction: 'ltr' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', direction: 'ltr' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', direction: 'ltr' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', direction: 'ltr' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', direction: 'ltr' },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', direction: 'ltr' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', direction: 'ltr' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', direction: 'ltr' },
  { code: 'sv', name: 'Swedish', nativeName: 'Svenska', direction: 'ltr' },
  { code: 'no', name: 'Norwegian', nativeName: 'Norsk', direction: 'ltr' },
  { code: 'da', name: 'Danish', nativeName: 'Dansk', direction: 'ltr' },
  { code: 'fi', name: 'Finnish', nativeName: 'Suomi', direction: 'ltr' },
];

export interface TranslatedContent {
  original: string;
  translations: Record<string, string>;
  lastUpdated: string;
  translationMethod: 'manual' | 'auto' | 'hybrid';
}

/**
 * Get marketplace default language
 */
export function getMarketplaceLanguage(marketplace: string): string {
  const marketplaceLanguages: Record<string, string> = {
    'Amazon US': 'en',
    'Amazon UK': 'en',
    'Amazon DE': 'de',
    'Amazon FR': 'fr',
    'Amazon IT': 'it',
    'Amazon ES': 'es',
    'Amazon CA': 'en',
    'Amazon JP': 'ja',
    'Amazon AU': 'en',
    'Amazon SG': 'en',
    'Amazon AE': 'ar',
    'Amazon SA': 'ar',
    'Amazon MX': 'es',
    'Amazon BR': 'pt',
    'Amazon IN': 'hi',
    'Amazon NL': 'nl',
    'Amazon PL': 'pl',
    'Amazon TR': 'tr',
    'Amazon SE': 'sv',
    'eBay US': 'en',
    'eBay UK': 'en',
    'eBay DE': 'de',
    'eBay FR': 'fr',
    'eBay IT': 'it',
    'eBay ES': 'es',
    'eBay AU': 'en',
    'Walmart US': 'en',
    'Shopee Singapore': 'en',
    'Shopee Malaysia': 'ms',
    'Shopee Thailand': 'th',
    'Shopee Philippines': 'en',
    'Shopee Vietnam': 'vi',
    'Shopee Indonesia': 'id',
    'Lazada Singapore': 'en',
    'Lazada Malaysia': 'ms',
    'Lazada Thailand': 'th',
    'Lazada Philippines': 'en',
    'Lazada Vietnam': 'vi',
    'Lazada Indonesia': 'id',
    'TikTok Shop US': 'en',
    'TikTok Shop UK': 'en',
  };
  
  return marketplaceLanguages[marketplace] || 'en';
}

/**
 * Get language by code
 */
export function getLanguage(code: string): Language | undefined {
  return SUPPORTED_LANGUAGES.find(l => l.code === code);
}

/**
 * Auto-translate text (mock implementation - in production use Google Translate API, DeepL, etc.)
 */
export async function autoTranslate(
  text: string,
  fromLanguage: string,
  toLanguage: string
): Promise<string> {
  // Mock translation for demonstration
  // In production, integrate with translation API:
  /*
  const response = await fetch('https://translation.googleapis.com/language/translate/v2', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      q: text,
      source: fromLanguage,
      target: toLanguage,
      key: process.env.GOOGLE_TRANSLATE_API_KEY
    })
  });
  const data = await response.json();
  return data.data.translations[0].translatedText;
  */
  
  return `[Auto-translated to ${toLanguage}]: ${text}`;
}

/**
 * Translate product listing to multiple languages
 */
export async function translateListing(
  listing: {
    title: string;
    bulletPoints: string[];
    description: string;
  },
  targetLanguages: string[]
): Promise<Record<string, any>> {
  const translations: Record<string, any> = {};
  
  for (const lang of targetLanguages) {
    translations[lang] = {
      title: await autoTranslate(listing.title, 'en', lang),
      bulletPoints: await Promise.all(
        listing.bulletPoints.map(bp => autoTranslate(bp, 'en', lang))
      ),
      description: await autoTranslate(listing.description, 'en', lang),
    };
  }
  
  return translations;
}

/**
 * Get translation quality score (mock implementation)
 */
export function getTranslationQuality(
  originalText: string,
  translatedText: string,
  targetLanguage: string
): number {
  // Mock quality score
  // In production, use AI-based quality assessment
  return 0.85 + Math.random() * 0.15; // Returns 0.85-1.0
}

/**
 * Detect language of text (mock implementation)
 */
export async function detectLanguage(text: string): Promise<string> {
  // Mock language detection
  // In production, use language detection API
  return 'en';
}

/**
 * Get marketplace-specific character limits
 */
export function getMarketplaceCharacterLimits(marketplace: string): {
  title: number;
  bulletPoints: number;
  description: number;
} {
  // Amazon generally has stricter limits
  const amazonLimits = {
    title: 200,
    bulletPoints: 500,
    description: 2000,
  };
  
  const ebayLimits = {
    title: 80,
    bulletPoints: 0, // eBay doesn't have bullet points
    description: 32000,
  };
  
  const defaultLimits = {
    title: 150,
    bulletPoints: 400,
    description: 5000,
  };
  
  if (marketplace.includes('Amazon')) return amazonLimits;
  if (marketplace.includes('eBay')) return ebayLimits;
  return defaultLimits;
}

/**
 * Validate translated content for marketplace compliance
 */
export function validateTranslation(
  translatedText: string,
  marketplace: string,
  language: string,
  fieldType: 'title' | 'bulletPoint' | 'description'
): {
  valid: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  const limits = getMarketplaceCharacterLimits(marketplace);
  
  // Check character limits
  const limit = fieldType === 'title' 
    ? limits.title 
    : fieldType === 'bulletPoint' 
      ? limits.bulletPoints 
      : limits.description;
  
  if (translatedText.length > limit) {
    errors.push(`Text exceeds ${limit} character limit (${translatedText.length} characters)`);
  }
  
  // Check for common issues
  if (translatedText.includes('[') || translatedText.includes(']')) {
    warnings.push('Text contains brackets which may indicate incomplete translation');
  }
  
  // Language-specific validation
  const lang = getLanguage(language);
  if (lang?.direction === 'rtl' && !translatedText.match(/[\u0600-\u06FF]/)) {
    warnings.push('RTL language detected but text may not contain RTL characters');
  }
  
  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Create translation glossary for brand-specific terms
 */
export interface GlossaryTerm {
  term: string;
  translations: Record<string, string>;
  doNotTranslate?: boolean;
  notes?: string;
}

export function createGlossary(terms: GlossaryTerm[]): Map<string, GlossaryTerm> {
  const glossary = new Map<string, GlossaryTerm>();
  terms.forEach(term => {
    glossary.set(term.term.toLowerCase(), term);
  });
  return glossary;
}

/**
 * Apply glossary to translation
 */
export function applyGlossary(
  text: string,
  glossary: Map<string, GlossaryTerm>,
  targetLanguage: string
): string {
  let result = text;
  
  glossary.forEach((term, key) => {
    if (term.doNotTranslate) {
      // Preserve the original term
      return;
    }
    
    const translation = term.translations[targetLanguage];
    if (translation) {
      // Simple replacement (in production, use more sophisticated NLP)
      const regex = new RegExp(key, 'gi');
      result = result.replace(regex, translation);
    }
  });
  
  return result;
}
