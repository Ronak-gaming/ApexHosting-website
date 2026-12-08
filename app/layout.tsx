import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.apexhost.co.in'),
  title: {
    default: 'Apex Host — High-Performance Minecraft Hosting India | Intel i7 & Low Ping',
    template: '%s | Apex Host',
  },
  description:
    'Apex Host (apexhost.co.in) offers ultra-low ping Minecraft server hosting in India & Asia powered by Intel Core i7 processors, NVMe SSDs, DDoS protection, and instant UPI/INR billing starting at ₹199/mo.',
  keywords: [
    'Apex Host',
    'Apex Host India',
    'Apex Host Best India',
    'ApexHost',
    'apexhost.co.in',
    'High Performance Host India',
    'Best Minecraft Hosting India',
    'Minecraft Hosting India',
    'Cheap Minecraft Server Hosting INR',
    'Low Ping Minecraft Hosting',
    'Java and Bedrock Crossplay Hosting',
    'Intel i7 Minecraft Hosting',
  ],
  alternates: {
    canonical: 'https://www.apexhost.co.in',
  },
  icons: {
    icon: '/logo.jpg',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://www.apexhost.co.in',
    siteName: 'Apex Host',
    title: 'Apex Host — High-Performance Minecraft Hosting India | Intel i7 & Low Ping',
    description:
      'Ultra-low ping Minecraft server hosting in India & Asia powered by Intel Core i7, NVMe SSDs, DDoS protection, and instant UPI/INR billing starting at ₹199/mo.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Apex Host — High-Performance Minecraft Hosting India | Intel i7 & Low Ping',
    description:
      'Ultra-low ping Minecraft server hosting in India & Asia powered by Intel Core i7, NVMe SSDs, DDoS protection, and instant UPI/INR billing starting at ₹199/mo.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#06080D] font-sans text-slate-100 antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
        {children}
      </body>
    </html>
  );
}
