import type { Metadata } from 'next';
import { IBM_Plex_Sans, IBM_Plex_Sans_Thai, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const ibmPlexSans = IBM_Plex_Sans({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const ibmPlexSansThai = IBM_Plex_Sans_Thai({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['thai', 'latin'],
  variable: '--font-thai',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'MatchLabel Pro - Enterprise Barcode & RFID Designer',
  description: 'Industrial-grade visual label designer and RFID printing automation platform for Chainway CP30, Zebra, and TSC printers.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="th"
      className={`${ibmPlexSans.variable} ${ibmPlexSansThai.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="h-full bg-[#121214] text-[#E4E4E7] font-sans overflow-hidden select-none">
        {children}
      </body>
    </html>
  );
}
