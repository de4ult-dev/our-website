import { pageMeta, pageTitles } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { Cta, PageHero } from "@/components/blocks";
import { IconBox } from "@/components/icons";
import { WorkFilter } from "@/components/interactive";
import ProjectCard from "@/components/ProjectCard";
import { getContent } from "@/lib/content";
import { load, type PageProps } from "@/i18n";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, t } = await load(params);
  return pageMeta(locale, "/work", pageTitles[locale].work, t.workPage.lead);
}

export default async function WorkPage({ params }: PageProps) {
  const { locale, t } = await load(params);
  const w = t.workPage;
  const { projects } = await getContent();

  const items = [
    ...projects.map((p) => ({ cats: p.categories as string[], node: <ProjectCard p={p} locale={locale} t={t.common} large /> })),
    {
      cats: ["*"],
      node: (
        <Link href={`/${locale}/contact`} className="card dashed" style={{ width: "100%", minHeight: 300 }}>
          <IconBox name="plus" round />
          <h2 className="h2" style={{ fontSize: 30 }}>{t.common.nextProjectTitle}</h2>
          <p className="p">{t.common.nextProjectText}</p>
        </Link>
      ),
    },
  ];

  return (
    <>
      <PageHero eyebrow={w.eyebrow} title={w.title} lead={w.lead} />
      <section className="wrap" style={{ paddingBottom: 112 }}>
        <WorkFilter label={w.filterLabel} filters={w.filters} projects={items} />
      </section>
      <Cta locale={locale} t={t.common} cta={t.nav.cta} />
    </>
  );
}
