'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from './button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './dropdown-menu';
import { Globe, Check } from 'lucide-react';
import { 
  useTranslation, 
  languageNames, 
  createLocalizedPath, 
  removeLocaleFromPath 
} from '@/lib/i18n-utils';
import { Locale, locales } from '@/lib/i18n';

export function LanguageSwitcher() {
  const { locale } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(false);

  const handleLanguageChange = async (newLocale: Locale) => {
    if (newLocale === locale) return;
    
    setIsLoading(true);
    
    try {
      // Remove current locale from pathname
      const pathWithoutLocale = removeLocaleFromPath(pathname);
      
      // Create new path with selected locale
      const newPath = createLocalizedPath(pathWithoutLocale, newLocale);
      
      router.push(newPath);
      router.refresh(); // Force refresh to ensure translations update
    } catch (error) {
      console.error('Error changing language:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const currentLanguage = languageNames[locale as Locale] || languageNames.en;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="w-auto px-2"
          disabled={isLoading}
        >
          <Globe className="h-4 w-4 mr-2" />
          <span className="hidden sm:inline">{currentLanguage.native}</span>
          <span className="sm:hidden">{(locale as string).toUpperCase()}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {locales.map((langLocale) => {
          const language = languageNames[langLocale];
          const isActive = langLocale === locale;
          
          return (
            <DropdownMenuItem
              key={langLocale}
              onClick={() => handleLanguageChange(langLocale)}
              className="flex items-center justify-between cursor-pointer"
              disabled={isLoading}
            >
              <div className="flex flex-col">
                <span className="text-sm font-medium">{language.native}</span>
                <span className="text-xs text-muted-foreground">{language.english}</span>
              </div>
              {isActive && (
                <Check className="h-4 w-4 text-primary" />
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
