export const locales = ['en', 'hi'] as const;
export type Locale = typeof locales[number];

export const defaultLocale: Locale = 'en';

// Import messages
import enMessages from '../messages/en.json';
import hiMessages from '../messages/hi.json';

export const messages = {
  en: enMessages,
  hi: hiMessages,
} as const;
