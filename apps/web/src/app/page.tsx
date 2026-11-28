import { getTranslations } from 'next-intl/server';
import { ThemeToggle } from '@/components/theme-toggle';
export default async function Home() {
  const t = await getTranslations('common');
  return <main className="mx-auto flex min-h-dvh max-w-5xl flex-col px-6 py-8"><header className="flex items-center justify-between gap-4"><span className="font-semibold">{t('product')}</span><ThemeToggle /></header><section className="flex flex-1 flex-col items-start justify-center gap-3"><p className="text-sm text-muted-foreground">{t('foundation')}</p><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t('tagline')}</h1><p className="text-muted-foreground">{t('description')}</p></section></main>;
}
