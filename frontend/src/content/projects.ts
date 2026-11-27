/*
  ┌──────────────────────────────────────────────────────────────────────┐
  │  PROJECTS — add, edit or remove projects here. Nothing else to touch. │
  └──────────────────────────────────────────────────────────────────────┘

  Each project shows up on the Work page (and the first ones on Home).
  Give it a `caseStudy` and it also gets its own page at /en/work/<slug>
  and /ar/work/<slug>. Without one, the card just shows `soonNote`.

  Images: put them in  frontend/public/projects/<slug>/  and write the path
  from "/projects/...", e.g. cover: "/projects/my-coach/cover.png".
  Until you add images, coloured placeholders are shown.

  Every text has { en, ar }. Text in [brackets] is a placeholder.

  To add a project: copy one block below, change the slug (lowercase, no
  spaces, e.g. "clinic-booking"), fill it in, save. Order here = order on
  the site.
*/

export type Localized = { en: string; ar: string };
export type Category = "web" | "mobile" | "erp" | "saas" | "design";

export type Project = {
  slug: string;
  name: Localized;
  /** Used by the filter on the Work page */
  categories: Category[];
  /** "live" = launched, "soon" = shows a "Launching soon" badge */
  status: "live" | "soon";
  /** Small labels on the card */
  tags: Localized[];
  /** One or two lines for the card */
  summary: Localized;
  /** Card picture (optional) */
  cover?: string;
  /** Placeholder colours used while there is no cover picture */
  color: string;
  textColor: string;
  /** "phone" draws a phone mockup, "screen" a dashboard mockup */
  mockup: "phone" | "screen";
  /** Shown on the card when there is no case study yet */
  soonNote?: Localized;
  caseStudy?: {
    lead: Localized;
    meta: { label: Localized; value: Localized }[];
    overview: Localized;
    challenge: Localized;
    solution: Localized;
    features: { title: Localized; text: Localized }[];
    tech: string[];
    result: Localized;
    quote?: { text: Localized; by: Localized };
    /** Up to 3 app screenshots for the phone mockup (optional) */
    screens?: string[];
  };
};

export const projects: Project[] = [
  {
    slug: "my-coach",
    name: { en: "My Coach", ar: "My Coach" },
    categories: ["mobile", "design"],
    status: "live",
    tags: [
      { en: "Mobile app", ar: "تطبيق موبايل" },
      { en: "UI/UX", ar: "UI/UX" },
    ],
    summary: {
      en: "[One or two lines on what My Coach does, who it's for and what you built.]",
      ar: "[سطر أو سطرين عن My Coach: ماذا يقدم، ولمن، وما الذي بنيتموه.]",
    },
    color: "#701F36",
    textColor: "#FFD9A8",
    mockup: "phone",
    caseStudy: {
      lead: {
        en: "[One sentence that sums up the product — e.g. “A mobile app that connects coaches with their clients…”]",
        ar: "[جملة واحدة تلخص المنتج، مثل: «تطبيق يربط المدربين بعملائهم…»]",
      },
      meta: [
        { label: { en: "Client", ar: "العميل" }, value: { en: "[Client name]", ar: "[اسم العميل]" } },
        { label: { en: "Industry", ar: "المجال" }, value: { en: "[Coaching / Fitness]", ar: "[تدريب / لياقة]" } },
        { label: { en: "Platform", ar: "المنصة" }, value: { en: "[iOS · Android]", ar: "[iOS · Android]" } },
        { label: { en: "Services", ar: "الخدمات" }, value: { en: "UI/UX · Mobile app", ar: "UI/UX · تطبيق موبايل" } },
      ],
      overview: {
        en: "[Describe the client and what they wanted to build. Who are the users, and what problem did they have before My Coach?]",
        ar: "[صِف العميل وما أراد بناءه. من المستخدمون؟ وما المشكلة التي واجهوها قبل My Coach؟]",
      },
      challenge: {
        en: "[The main challenges — e.g. scheduling, tracking progress, payments, keeping users engaged.]",
        ar: "[أهم التحديات، مثل المواعيد ومتابعة التقدم والمدفوعات والحفاظ على تفاعل المستخدمين.]",
      },
      solution: { en: "[How you approached the design and build.]", ar: "[كيف تعاملتم مع التصميم والتطوير.]" },
      features: [1, 2, 3, 4].map((n) => ({
        title: { en: `[Feature ${n}]`, ar: `[ميزة ${n}]` },
        text: { en: "[What this feature lets users do.]", ar: "[ماذا تتيح هذه الميزة للمستخدم.]" },
      })),
      tech: ["[Flutter / React Native]", "[Backend]", "[Database]", "[Hosting]"],
      result: {
        en: "[What happened after launch — users, ratings, feedback from the client. Use real numbers only.]",
        ar: "[ماذا حدث بعد الإطلاق: المستخدمون والتقييمات ورأي العميل. استخدم أرقامًا حقيقية فقط.]",
      },
      quote: {
        text: { en: "[A short quote from the client about working with DEFAULT.]", ar: "[اقتباس قصير من العميل عن تجربته مع DEFAULT.]" },
        by: { en: "[Client name], [Role]", ar: "[اسم العميل]، [المنصب]" },
      },
      screens: [],
    },
  },
  {
    slug: "erp",
    name: { en: "[ERP name]", ar: "[اسم النظام]" },
    categories: ["erp", "web"],
    status: "soon",
    tags: [
      { en: "ERP system", ar: "نظام ERP" },
      { en: "Web app", ar: "تطبيق ويب" },
    ],
    summary: {
      en: "[One or two lines on what the ERP covers and who it's for.]",
      ar: "[سطر أو سطرين عما يغطيه النظام ولمن.]",
    },
    color: "#F47721",
    textColor: "#3A1220",
    mockup: "screen",
    soonNote: { en: "Case study coming after launch", ar: "دراسة الحالة بعد الإطلاق" },
  },
];

export const tr = (x: Localized, locale: "en" | "ar") => x[locale];
export const projectsWithCaseStudy = () => projects.filter((p) => p.caseStudy);
