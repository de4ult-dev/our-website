import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import Legal from "@/components/Legal";
import { load, type PageProps } from "@/i18n";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, t } = await load(params);
  return pageMeta(locale, "/terms", t.legal.termsTitle, t.meta.description);
}

export default async function TermsPage({ params }: PageProps) {
  const { t } = await load(params);
  return <Legal t={t.legal} title={t.legal.termsTitle} intro={t.legal.termsIntro} sections={t.legal.terms} />;
}
