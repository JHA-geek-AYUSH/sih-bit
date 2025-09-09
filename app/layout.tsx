import type React from 'react';
import { Inter } from 'next/font/google';
import './globals.css';

// Using Inter font as a fallback since Geist is having issues
const inter = Inter({ subsets: ['latin'] });

// The root layout only defines html and body tags
// The actual layout with providers is in [locale]/layout.tsx
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        {children}
      </body>
    </html>
  )
}
