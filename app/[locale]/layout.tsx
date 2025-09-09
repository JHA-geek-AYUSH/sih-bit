import type React from 'react';
import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { Suspense } from 'react';
import { SessionProvider } from '@/components/providers/session-provider';
import { ThemeProvider } from '@/components/theme-provider';
import { SmartThemeToggle } from '@/components/smart-theme-toggle';
import { Toaster } from '@/components/ui/toaster';
import { notFound } from 'next/navigation';
import { locales } from '@/i18n';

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

  // Providing all messages to the client side is the easiest way to get started
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <NextIntlClientProvider messages={messages}>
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
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
