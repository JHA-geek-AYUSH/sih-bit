import type React from 'react';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Suspense } from 'react';
import { SessionProvider } from '@/components/providers/session-provider';
import { ThemeProvider } from '@/components/theme-provider';
import { SmartThemeToggle } from '@/components/smart-theme-toggle';
import { Toaster } from '@/components/ui/toaster';
import './globals.css';

// Using Inter font as a fallback since Geist is having issues
const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Jharkhand Municipal Corporation Dashboard',
  description:
    'Digital governance platform for Jharkhand Municipal Corporation - Citizen services, issue management, and community engagement',
  generator: 'v0.app',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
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
      </body>
    </html>
  )
}
