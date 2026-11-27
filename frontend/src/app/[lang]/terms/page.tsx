import type { Metadata } from "next";
import Legal from "@/components/Legal";
import { load, type PageProps } from "@/i18n";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { t } = await load(params);
  return { title: t.legal.termsTitle };
}

export default async function TermsPage({ params }: PageProps) {
  const { t } = await load(params);
  return <Legal t={t.legal} title={t.legal.termsTitle} intro={t.legal.termsIntro} sections={t.legal.terms} />;
}
