// Starting content, written to the database the first time it is empty.
// After that, edit everything from the admin dashboard (/admin).
import type { ContactInfo, ProjectInput, TeamInput } from "./schemas.js";

const L = (en: string, ar: string) => ({ en, ar });

export const seedProjects: ProjectInput[] = [
  {
    slug: "my-coach",
    published: true,
    type: "client",
    gallery: [],
    name: L("My Coach", "My Coach"),
    categories: ["mobile", "design"],
    status: "live",
    tags: [L("Mobile app", "تطبيق موبايل"), L("UI/UX", "UI/UX")],
    summary: L("[One or two lines on what My Coach does, who it's for and what you built.]", "[سطر أو سطرين عن My Coach: ماذا يقدم، ولمن، وما الذي بنيتموه.]"),
    color: "#701F36",
    textColor: "#FFD9A8",
    mockup: "phone",
    caseStudy: {
      lead: L("[One sentence that sums up the product — e.g. “A mobile app that connects coaches with their clients…”]", "[جملة واحدة تلخص المنتج، مثل: «تطبيق يربط المدربين بعملائهم…»]"),
      meta: [
        { label: L("Client", "العميل"), value: L("[Client name]", "[اسم العميل]") },
        { label: L("Industry", "المجال"), value: L("[Coaching / Fitness]", "[تدريب / لياقة]") },
        { label: L("Platform", "المنصة"), value: L("[iOS · Android]", "[iOS · Android]") },
        { label: L("Services", "الخدمات"), value: L("UI/UX · Mobile app", "UI/UX · تطبيق موبايل") },
      ],
      overview: L("[Describe the client and what they wanted to build. Who are the users, and what problem did they have before My Coach?]", "[صِف العميل وما أراد بناءه. من المستخدمون؟ وما المشكلة التي واجهوها قبل My Coach؟]"),
      challenge: L("[The main challenges — e.g. scheduling, tracking progress, payments, keeping users engaged.]", "[أهم التحديات، مثل المواعيد ومتابعة التقدم والمدفوعات والحفاظ على تفاعل المستخدمين.]"),
      solution: L("[How you approached the design and build.]", "[كيف تعاملتم مع التصميم والتطوير.]"),
      features: [1, 2, 3, 4].map((n) => ({ title: L(`[Feature ${n}]`, `[ميزة ${n}]`), text: L("[What this feature lets users do.]", "[ماذا تتيح هذه الميزة للمستخدم.]") })),
      tech: ["[Flutter / React Native]", "[Backend]", "[Database]", "[Hosting]"],
      result: L("[What happened after launch — users, ratings, feedback from the client. Use real numbers only.]", "[ماذا حدث بعد الإطلاق: المستخدمون والتقييمات ورأي العميل. استخدم أرقامًا حقيقية فقط.]"),
      quote: { text: L("[A short quote from the client about working with DEFAULT.]", "[اقتباس قصير من العميل عن تجربته مع DEFAULT.]"), by: L("[Client name], [Role]", "[اسم العميل]، [المنصب]") },
      screens: [],
    },
  },
  {
    slug: "erp",
    published: true,
    type: "client",
    gallery: [],
    name: L("[ERP name]", "[اسم النظام]"),
    categories: ["erp", "web"],
    status: "soon",
    tags: [L("ERP system", "نظام ERP"), L("Web app", "تطبيق ويب")],
    summary: L("[One or two lines on what the ERP covers and who it's for.]", "[سطر أو سطرين عما يغطيه النظام ولمن.]"),
    color: "#F47721",
    textColor: "#3A1220",
    mockup: "screen",
    soonNote: L("Case study coming after launch", "دراسة الحالة بعد الإطلاق"),
  },
];

export const seedTeam: TeamInput[] = [
  { published: true, name: L("[Name]", "[الاسم]"), role: L("[Co-founder & CEO]", "[شريك مؤسس والرئيس التنفيذي]") },
  { published: true, name: L("[Name]", "[الاسم]"), role: L("[Co-founder & CTO]", "[شريك مؤسس والمدير التقني]") },
  { published: true, name: L("[Name]", "[الاسم]"), role: L("[UI/UX Designer]", "[مصمم UI/UX]") },
  { published: true, name: L("[Name]", "[الاسم]"), role: L("[Developer]", "[مطوّر]") },
];

export const seedContact: ContactInfo = {
  email: "[hello@yourdomain.com]",
  phone: "[+20 1X XXXX XXXX]",
  whatsapp: "",
  address: L("[Address], [City], Egypt", "[العنوان]، [المدينة]، مصر"),
  city: L("[City], Egypt", "[المدينة]، مصر"),
  hours: L("[Sun–Thu, 10am–6pm]", "[الأحد–الخميس، 10ص–6م]"),
  linkedin: "",
  facebook: "",
  instagram: "",
};
