import { pageMeta, pageTitles } from "@/lib/seo";
import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { PageHero, SectionHead } from "@/components/blocks";
import { Arrow, IconBox } from "@/components/icons";
import { Faq } from "@/components/interactive";
import { load, type PageProps } from "@/i18n";
import { tr } from "@/content/projects";
import { getContent } from "@/lib/content";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, t } = await load(params);
  return pageMeta(locale, "/contact", pageTitles[locale].contact, t.contact.lead);
}

export default async function ContactPage({ params }: PageProps) {
  const { locale, t } = await load(params);
  const c = t.contact;
  const { contact } = await getContent();
  const info = [
    { icon: "mail", label: c.infoEmail, value: contact.email, ltr: false },
    { icon: "phone", label: c.infoPhone, value: contact.phone, ltr: true },
    { icon: "pin", label: c.infoOffice, value: tr(contact.address, locale), ltr: false },
    { icon: "clock", label: c.infoHours, value: tr(contact.hours, locale), ltr: false },
  ];

  return (
    <>
      <PageHero eyebrow={c.eyebrow} title={c.title} lead={c.lead} />
      <section className="wrap" style={{ paddingBottom: 112, display: "flex", flexWrap: "wrap", gap: 32, alignItems: "flex-start" }}>
        <div className="in d3" style={{ flex: "999 1 540px", minWidth: 0, background: "#fff", border: "1px solid var(--line-soft)", borderRadius: 28, padding: "clamp(22px, 4vw, 48px)" }}>
          <ContactForm locale={locale} t={c} />
        </div>
        <div className="in d4 stack" style={{ flex: "1 1 320px", gap: 14 }}>
          {info.map((it) => (
            <div key={it.label} className="card" style={{ flexDirection: "row", alignItems: "center", gap: 16, padding: 22 }}>
              <IconBox name={it.icon} />
              <div className="stack" style={{ gap: 4, minWidth: 0 }}>
                <span className="tag">{it.label}</span>
                <span dir={it.ltr ? "ltr" : undefined} style={{ fontWeight: 700, fontSize: 17 }}>{it.value}</span>
              </div>
            </div>
          ))}
          <a
            href={`https://wa.me/${contact.whatsapp}`}
            className="btn btn-amber"
            style={{ borderRadius: 20, minHeight: 68, justifyContent: "space-between", fontSize: 17 }}
          >
            {c.whatsapp} <Arrow />
          </a>
        </div>
      </section>

      <section className="band">
        <div className="wrap sec" style={{ maxWidth: 900 }}>
          <SectionHead eyebrow={c.faqEyebrow} title={c.faqTitle} />
          <Faq items={c.faqs} />
        </div>
      </section>
    </>
  );
}
