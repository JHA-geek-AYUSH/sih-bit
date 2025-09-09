import { useParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { messages, Locale, locales } from './i18n';
type RecursiveKeyOf<TObj extends object> = {
  [TKey in keyof TObj & (string | number)]: RecursiveKeyOfHandleValue<TObj[TKey], `${TKey}`>;
}[keyof TObj & (string | number)];

type RecursiveKeyOfInner<TObj extends object> = {
  [TKey in keyof TObj & (string | number)]: RecursiveKeyOfHandleValue<TObj[TKey], `${TKey}`>;
}[keyof TObj & (string | number)];

type RecursiveKeyOfHandleValue<TValue, Text extends string> = TValue extends any[]
  ? Text
  : TValue extends object
  ? Text | `${Text}.${RecursiveKeyOfInner<TValue>}`
  : Text;

// Translation key type
export type TranslationKey = RecursiveKeyOf<typeof messages.en>;

// Get translation by key with dot notation support
function getTranslationByKey(obj: any, key: string): string {
  return key.split('.').reduce((o, i) => o?.[i], obj) || key;
}

// Validate locale
export function isValidLocale(locale: string): locale is Locale {
  return locales.includes(locale as Locale);
}

// Get locale from pathname
export function getLocaleFromPathname(pathname: string): Locale {
  const segments = pathname.split('/');
  const possibleLocale = segments[1];
  
  if (possibleLocale && isValidLocale(possibleLocale)) {
    return possibleLocale;
  }
  
  return 'en'; // Default fallback
}

// Translation hook
export function useTranslation() {
  const params = useParams();
  const locale = (params?.locale as Locale) || 'en';
  
  const t = useCallback((key: TranslationKey, fallback?: string): string => {
    const translation = getTranslationByKey(messages[locale], key);
    return translation || fallback || key;
  }, [locale]);
  
  const formatMessage = useCallback((key: TranslationKey, values?: Record<string, string | number>): string => {
    let message = t(key);
    
    if (values) {
      Object.entries(values).forEach(([placeholder, value]) => {
        message = message.replace(new RegExp(`{${placeholder}}`, 'g'), String(value));
      });
    }
    
    return message;
  }, [t]);
  
  return useMemo(() => ({
    t,
    formatMessage,
    locale,
    isRTL: false, // Hindi uses LTR, but this can be extended for RTL languages
  }), [t, formatMessage, locale]);
}

// Server-side translation utility
export function getTranslations(locale: Locale) {
  const t = (key: TranslationKey, fallback?: string): string => {
    const translation = getTranslationByKey(messages[locale], key);
    return translation || fallback || key;
  };
  
  const formatMessage = (key: TranslationKey, values?: Record<string, string | number>): string => {
    let message = t(key);
    
    if (values) {
      Object.entries(values).forEach(([placeholder, value]) => {
        message = message.replace(new RegExp(`{${placeholder}}`, 'g'), String(value));
      });
    }
    
    return message;
  };
  
  return {
    t,
    formatMessage,
    locale,
    isRTL: false,
  };
}

// Locale routing utilities
export function createLocalizedPath(path: string, locale: Locale): string {
  // Remove leading slash if present
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `/${locale}${cleanPath ? `/${cleanPath}` : ''}`;
}

export function removeLocaleFromPath(path: string): string {
  const segments = path.split('/');
  if (segments.length > 1 && isValidLocale(segments[1])) {
    segments.splice(1, 1);
  }
  return segments.join('/') || '/';
}

// Language name mapping
export const languageNames: Record<Locale, { native: string; english: string }> = {
  en: { native: 'English', english: 'English' },
  hi: { native: 'हिंदी', english: 'Hindi' },
};

// Direction mapping for future RTL support
export const languageDirections: Record<Locale, 'ltr' | 'rtl'> = {
  en: 'ltr',
  hi: 'ltr',
};

// Format date according to locale
export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'hi' ? 'hi-IN' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

// Format number according to locale
export function formatNumber(number: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'hi' ? 'hi-IN' : 'en-US').format(number);
}

// Format currency according to locale
export function formatCurrency(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'hi' ? 'hi-IN' : 'en-US', {
    style: 'currency',
    currency: locale === 'hi' ? 'INR' : 'USD',
  }).format(amount);
}
