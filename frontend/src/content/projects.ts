/*
  Default projects. The live site reads projects from the admin dashboard
  (/admin → Projects). This list is only used when the site can't reach the
  backend, and as the starting content the backend copies on first run
  (see backend/src/content/seed.ts).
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
  /** "product" = our own product, "client" = client work (case study), "concept" = self-initiated design study */
  type?: "client" | "product" | "concept";
  /** Screenshots: the first ones fill the card when there is no cover, all show in the page gallery */
  gallery?: string[];
  published?: boolean;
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

export const defaultProjects: Project[] = [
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

export type TeamMember = { name: Localized; role: Localized; photo?: string };

export type ContactInfo = {
  email: string;
  phone: string;
  /** digits only with country code, e.g. 201001234567 */
  whatsapp: string;
  address: Localized;
  city: Localized;
  hours: Localized;
  linkedin: string;
  facebook: string;
  instagram: string;
};

export const defaultTeam: TeamMember[] = [
  { name: { en: "[Name]", ar: "[الاسم]" }, role: { en: "[Co-founder & CEO]", ar: "[شريك مؤسس والرئيس التنفيذي]" } },
  { name: { en: "[Name]", ar: "[الاسم]" }, role: { en: "[Co-founder & CTO]", ar: "[شريك مؤسس والمدير التقني]" } },
  { name: { en: "[Name]", ar: "[الاسم]" }, role: { en: "[UI/UX Designer]", ar: "[مصمم UI/UX]" } },
  { name: { en: "[Name]", ar: "[الاسم]" }, role: { en: "[Developer]", ar: "[مطوّر]" } },
];

export const defaultContact: ContactInfo = {
  email: "[hello@yourdomain.com]",
  phone: "[+20 1X XXXX XXXX]",
  whatsapp: "",
  address: { en: "[Address], [City], Egypt", ar: "[العنوان]، [المدينة]، مصر" },
  city: { en: "[City], Egypt", ar: "[المدينة]، مصر" },
  hours: { en: "[Sun–Thu, 10am–6pm]", ar: "[الأحد–الخميس، 10ص–6م]" },
  linkedin: "",
  facebook: "",
  instagram: "",
};
