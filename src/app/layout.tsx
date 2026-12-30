import type { Metadata, Viewport } from 'next';
import { Fredericka_the_Great, Inter, Inter_Tight, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';
import './globals.css';

const sans = Inter_Tight({ subsets: ['latin'], variable: '--font-sans' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const wordmark = Plus_Jakarta_Sans({ subsets: ['latin'], weight: '800', variable: '--font-wordmark' });
const chalk = Fredericka_the_Great({ subsets: ['latin'], weight: '400', variable: '--font-chalk', adjustFontFallback: false });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

const description = 'A local-first workbench for exploring components, inspecting styles, and understanding your React UI.';

/* Absolute URLs for social images. Vercel supplies the production domain; set NEXT_PUBLIC_SITE_URL to use a custom one. */
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Snoop UI - Understand your UI',
  description,
  openGraph: { title: 'Snoop UI - Understand your UI', description, type: 'website', siteName: 'Snoop UI' },
  twitter: { card: 'summary_large_image', title: 'Snoop UI - Understand your UI', description },
};

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fafafa' },
    { media: '(prefers-color-scheme: dark)', color: '#161616' },
  ],
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: 'Snoop UI', description },
    {
      '@type': 'SoftwareApplication',
      name: 'Snoop UI',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any',
      description,
      codeRepository: 'https://github.com/rubyaj24/snoop-ui',
    },
  ],
};

const themeInit =
  "try{var t=localStorage.getItem('theme');if(t=='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark');if(sessionStorage.getItem('snoop-seen-intro'))document.documentElement.classList.add('seen-intro');sessionStorage.setItem('snoop-seen-intro','1')}catch(e){}";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script id="theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeInit }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      </head>
      <body className={`${sans.variable} ${inter.variable} ${wordmark.variable} ${chalk.variable} ${mono.variable}`}>{children}</body>
    </html>
  );
}
