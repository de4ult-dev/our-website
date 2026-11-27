import type { Metadata } from "next";
import Legal from "@/components/Legal";
import { load, type PageProps } from "@/i18n";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { t } = await load(params);
  return { title: t.legal.privacyTitle };
}

export default async function PrivacyPage({ params }: PageProps) {
  const { t } = await load(params);
  return <Legal t={t.legal} title={t.legal.privacyTitle} intro={t.legal.privacyIntro} sections={t.legal.privacy} />;
}
