'use client';

import { ReactNode } from 'react';
import { I18nProvider as BaseI18nProvider } from '@/hooks/use-i18n';
import { type Locale } from '@/lib/i18n';

interface ClientI18nProviderProps {
  children: ReactNode;
  locale: Locale;
}

export function ClientI18nProvider({ children, locale }: ClientI18nProviderProps) {
  const handleLocaleChange = (newLocale: Locale) => {
    // This will be handled by the language switcher component
    // through navigation, not state updates
  };

  return (
    <BaseI18nProvider locale={locale} onLocaleChange={handleLocaleChange}>
      {children}
    </BaseI18nProvider>
  );
}
