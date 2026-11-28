import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale } from 'next-intl/server';
import { ThemeProvider } from '@/components/theme-provider';
import '@fontsource-variable/inter';
import './globals.css';

export const metadata: Metadata = { title: { default: 'DSS Workspace', template: '%s | DSS Workspace' }, description: 'Less noise. More progress.' };
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  return <html lang={locale} suppressHydrationWarning><body><NextIntlClientProvider><ThemeProvider>{children}</ThemeProvider></NextIntlClientProvider></body></html>;
}
