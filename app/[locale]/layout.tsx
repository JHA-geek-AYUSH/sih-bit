import type React from 'react';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SessionProvider } from '@/components/providers/session-provider';
import { ThemeProvider } from '@/components/theme-provider';
import { SmartThemeToggle } from '@/components/smart-theme-toggle';
import { Toaster } from '@/components/ui/toaster';
import { ClientI18nProvider } from '@/components/providers/i18n-provider';
import { HtmlLangProvider } from '@/components/html-lang-provider';
import { notFound } from 'next/navigation';
import { locales, type Locale } from '@/lib/i18n';

export const metadata: Metadata = {
  title: 'Jharkhand Municipal Corporation Dashboard',
  description:
    'Digital governance platform for Jharkhand Municipal Corporation - Citizen services, issue management, and community engagement',
  generator: 'v0.app',
};

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  
  // Validate that the incoming `locale` parameter is valid
  if (!locales.includes(locale as any)) {
    notFound();
  }

  return (
    <HtmlLangProvider locale={locale}>
      <ClientI18nProvider locale={locale as Locale}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
          storageKey="jharkhand-mc-theme"
        >
          <SessionProvider>
            <Suspense fallback={
              <div className="flex min-h-screen items-center justify-center bg-background">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            }>
              {children}
            </Suspense>
            <Toaster />
          </SessionProvider>
          <SmartThemeToggle />
        </ThemeProvider>
      </ClientI18nProvider>
    </HtmlLangProvider>
  )
}
