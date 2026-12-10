// One landing page per service, written for the searches people in Egypt make
// ("mobile app development company in Egypt", "شركة برمجة تطبيقات في مصر").
// The short name, points and CTA of each service still come from the dictionaries.
import type { Locale } from "@/i18n";

type Copy = {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string[];
  forWho: string[];
  faqs: { q: string; a: string }[];
};

export type ServiceKey = "web" | "mobile" | "design" | "erp" | "saas" | "support";

export const serviceLabels: Record<Locale, { forWho: string; whatYouGet: string; process: string; faq: string; related: string; others: string; home: string; services: string; more: string }> = {
  en: {
    forWho: "Who it's for",
    whatYouGet: "What you get",
    process: "How we work",
    faq: "Frequently asked questions",
    related: "Related work",
    others: "Other services",
    home: "Home",
    services: "Services",
    more: "Learn more",
  },
  ar: {
    forWho: "لمن هذه الخدمة",
    whatYouGet: "ماذا ستحصل عليه",
    process: "طريقة عملنا",
    faq: "أسئلة شائعة",
    related: "أعمال ذات صلة",
    others: "خدمات أخرى",
    home: "الرئيسية",
    services: "خدماتنا",
    more: "اعرف المزيد",
  },
};

/** URL slug of each service; the same in both languages so hreflang pairs line up. */
export const serviceSlugs: Record<ServiceKey, string> = {
  web: "web-development",
  mobile: "mobile-app-development",
  design: "ui-ux-design",
  erp: "erp-systems",
  saas: "saas-development",
  support: "technical-support",
};

/** Project categories that count as related work for each service. */
export const serviceCategories: Record<ServiceKey, string[]> = {
  web: ["web"],
  mobile: ["mobile"],
  design: ["web", "mobile", "design"],
  erp: ["erp"],
  saas: ["web", "erp", "saas"],
  support: ["web", "mobile", "erp"],
};

export const servicePages: Record<ServiceKey, Record<Locale, Omit<Copy, "slug">>> = {
  web: {
    en: {
      metaTitle: "Website Development Company in Egypt",
      metaDescription:
        "DEFAULT builds fast, secure websites and web platforms in Egypt: company websites, landing pages, portals and admin dashboards, in Arabic and English, ready for Google.",
      h1: "Website development in Egypt",
      intro: [
        "Your website is often the first place a client meets your business. We design and build websites that load fast, look right on every phone, and make it easy for people to contact you.",
        "From a company website or landing page to a full web platform with a customer portal and admin dashboard, we build it in Arabic, English or both, and hand you a control panel so you can update the content yourself.",
      ],
      forWho: [
        "Companies that need a professional website that wins trust",
        "Businesses launching a product or campaign that need a landing page",
        "Teams that need a portal, booking system or internal dashboard",
        "Anyone with an old website that is slow, hard to edit or not on Google",
      ],
      faqs: [
        { q: "How long does it take to build a website?", a: "A company website usually takes 2 to 4 weeks. A web platform with a portal or dashboard takes longer, and we agree the timeline with you before we start." },
        { q: "Will the website be in Arabic and English?", a: "Yes, if you need both. We build bilingual websites with proper right-to-left Arabic layout, and each language gets its own pages so both can appear on Google." },
        { q: "Can I edit the website myself?", a: "Yes. We give you an admin panel to update text, images, projects and contact details without touching code." },
        { q: "Do you help the website appear on Google?", a: "Every website we build is fast, mobile-friendly and set up for search engines, with titles, descriptions, a sitemap and Google Search Console." },
      ],
    },
    ar: {
      metaTitle: "شركة تصميم وبرمجة مواقع في مصر",
      metaDescription:
        "ديفولت تصمم وتبرمج مواقع إلكترونية سريعة وآمنة في مصر: مواقع شركات وصفحات هبوط وبوابات ولوحات تحكم، بالعربي والإنجليزي وجاهزة لجوجل.",
      h1: "تصميم وبرمجة المواقع في مصر",
      intro: [
        "موقعك الإلكتروني غالبًا هو أول مكان يتعرف فيه العميل على شركتك. نصمم ونبرمج مواقع سريعة، تظهر بشكل صحيح على كل الموبايلات، وتسهّل على الناس التواصل معك.",
        "من موقع شركة أو صفحة هبوط إلى منصة ويب كاملة ببوابة للعملاء ولوحة تحكم، نبنيها بالعربي أو الإنجليزي أو الاثنين، ونسلّمك لوحة تحكم لتعدّل المحتوى بنفسك.",
      ],
      forWho: [
        "الشركات التي تحتاج موقعًا احترافيًا يكسب ثقة العملاء",
        "المشروعات التي تطلق منتجًا أو حملة وتحتاج صفحة هبوط",
        "الفرق التي تحتاج بوابة أو نظام حجز أو لوحة تحكم داخلية",
        "من لديه موقع قديم بطيء أو صعب التعديل أو لا يظهر على جوجل",
      ],
      faqs: [
        { q: "كم يستغرق تنفيذ الموقع؟", a: "موقع الشركة يستغرق عادة من أسبوعين إلى 4 أسابيع. المنصات التي تحتوي على بوابة أو لوحة تحكم تحتاج وقتًا أطول، ونتفق معك على المدة قبل البدء." },
        { q: "هل سيكون الموقع بالعربي والإنجليزي؟", a: "نعم إذا احتجت اللغتين. نبني مواقع ثنائية اللغة بتنسيق عربي صحيح من اليمين لليسار، ولكل لغة صفحاتها الخاصة لتظهر الاثنتان على جوجل." },
        { q: "هل أستطيع تعديل الموقع بنفسي؟", a: "نعم. نسلّمك لوحة تحكم لتعديل النصوص والصور والمشروعات وبيانات التواصل بدون أي كود." },
        { q: "هل تساعدون الموقع على الظهور في جوجل؟", a: "كل موقع نبنيه سريع ومتوافق مع الموبايل ومجهز لمحركات البحث، بالعناوين والأوصاف وخريطة الموقع وربطه بـ Google Search Console." },
      ],
    },
  },
  mobile: {
    en: {
      metaTitle: "Mobile App Development Company in Egypt (iOS & Android)",
      metaDescription:
        "DEFAULT designs and develops iOS and Android apps in Egypt, from the first idea to publishing on the App Store and Google Play, with payments, maps and notifications.",
      h1: "Mobile app development in Egypt",
      intro: [
        "We design and build mobile apps for iOS and Android that feel fast and natural to use. Where it makes sense we use one codebase for both platforms, so you launch sooner and maintain one app instead of two.",
        "We take care of the whole journey: the idea and screens, the app itself, the admin dashboard behind it, and publishing on the App Store and Google Play.",
      ],
      forWho: [
        "Startups turning an idea into a first version (MVP)",
        "Businesses that want an app for their customers: ordering, booking or loyalty",
        "Marketplaces that connect two sides, like customers and service providers",
        "Companies that need an internal app for their field team",
      ],
      faqs: [
        { q: "Do you build for both iOS and Android?", a: "Yes. We usually build one cross-platform app that runs on both, and build natively when a project needs it." },
        { q: "How long does it take to build an app?", a: "A first version usually takes 2 to 4 months, depending on the features. We start with what you need to launch and add the rest in later phases." },
        { q: "Do you publish the app on the stores?", a: "Yes. We prepare the store listings and publish the app on the App Store and Google Play under your own developer accounts." },
        { q: "Does the app come with an admin dashboard?", a: "Most apps need one, so we build a web dashboard to manage users, orders, content and reports." },
      ],
    },
    ar: {
      metaTitle: "شركة برمجة تطبيقات موبايل في مصر (iOS وأندرويد)",
      metaDescription:
        "ديفولت تصمم وتبرمج تطبيقات موبايل iOS وأندرويد في مصر، من الفكرة حتى النشر على App Store وGoogle Play، مع الدفع والخرائط والإشعارات.",
      h1: "برمجة تطبيقات الموبايل في مصر",
      intro: [
        "نصمم ونبرمج تطبيقات موبايل لـ iOS وأندرويد سريعة وسهلة الاستخدام. عندما يكون ذلك مناسبًا نستخدم كودًا واحدًا للمنصتين، فتطلق أسرع وتصون تطبيقًا واحدًا بدل اثنين.",
        "نتولى الرحلة كاملة: الفكرة والشاشات، والتطبيق نفسه، ولوحة التحكم التي تديره، والنشر على App Store وGoogle Play.",
      ],
      forWho: [
        "الشركات الناشئة التي تحوّل فكرة إلى نسخة أولى (MVP)",
        "المشروعات التي تريد تطبيقًا لعملائها: طلبات أو حجوزات أو ولاء",
        "المنصات التي تربط طرفين، مثل العملاء ومقدمي الخدمة",
        "الشركات التي تحتاج تطبيقًا داخليًا لفريقها الميداني",
      ],
      faqs: [
        { q: "هل تبرمجون لـ iOS وأندرويد؟", a: "نعم. عادة نبني تطبيقًا واحدًا متعدد المنصات يعمل على الاثنين، ونبرمج بشكل أصلي (Native) عندما يحتاج المشروع ذلك." },
        { q: "كم يستغرق تنفيذ التطبيق؟", a: "النسخة الأولى تستغرق عادة من شهرين إلى 4 شهور حسب المميزات. نبدأ بما تحتاجه للإطلاق ونضيف الباقي في مراحل لاحقة." },
        { q: "هل تنشرون التطبيق على المتاجر؟", a: "نعم. نجهّز صفحات التطبيق وننشره على App Store وGoogle Play باسم حساباتك أنت." },
        { q: "هل يأتي التطبيق بلوحة تحكم؟", a: "معظم التطبيقات تحتاجها، لذلك نبني لوحة تحكم ويب لإدارة المستخدمين والطلبات والمحتوى والتقارير." },
      ],
    },
  },
  design: {
    en: {
      metaTitle: "UI/UX Design Agency in Egypt",
      metaDescription:
        "DEFAULT designs clear, consistent app and website interfaces in Egypt: user flows, wireframes, visual design, design systems and clickable prototypes.",
      h1: "UI/UX design in Egypt",
      intro: [
        "Good design makes a product easy to use and easy to trust. We design the experience before anything is built, so you can click through your product, test it with real users and approve it with confidence.",
        "We design in Arabic and English, with right-to-left layouts done properly, and hand over a design system your developers can follow.",
      ],
      forWho: [
        "Founders who want to see and test their idea before building it",
        "Teams redesigning an app or website that users find confusing",
        "Developers who need clear screens and a design system to build from",
        "Products that need a proper Arabic, right-to-left experience",
      ],
      faqs: [
        { q: "What do I receive at the end?", a: "The user flows, every screen in Figma, a clickable prototype and a design system with colors, type and components." },
        { q: "Can you design only, without development?", a: "Yes. We can design for your own developers, or carry on and build the product with you." },
        { q: "Do you design for Arabic users?", a: "Yes. We design right-to-left layouts properly, not as a mirrored copy of the English version." },
      ],
    },
    ar: {
      metaTitle: "شركة تصميم UI/UX في مصر",
      metaDescription:
        "ديفولت تصمم واجهات تطبيقات ومواقع واضحة ومتناسقة في مصر: رحلة المستخدم والتصميمات المبدئية والتصميم المرئي وأنظمة التصميم والنماذج التفاعلية.",
      h1: "تصميم واجهات وتجربة المستخدم UI/UX في مصر",
      intro: [
        "التصميم الجيد يجعل المنتج سهل الاستخدام وموثوقًا. نصمم التجربة قبل بناء أي شيء، لتتصفح منتجك وتجربه مع مستخدمين حقيقيين وتعتمده بثقة.",
        "نصمم بالعربي والإنجليزي بتنسيق صحيح من اليمين لليسار، ونسلّم نظام تصميم يستطيع مطوروك الالتزام به.",
      ],
      forWho: [
        "أصحاب الأفكار الذين يريدون رؤية فكرتهم وتجربتها قبل تنفيذها",
        "الفرق التي تعيد تصميم تطبيق أو موقع يجده المستخدمون صعبًا",
        "المطورون الذين يحتاجون شاشات واضحة ونظام تصميم للتنفيذ",
        "المنتجات التي تحتاج تجربة عربية صحيحة من اليمين لليسار",
      ],
      faqs: [
        { q: "ماذا أستلم في النهاية؟", a: "رحلة المستخدم، وكل الشاشات على Figma، ونموذجًا تفاعليًا قابلًا للتجربة، ونظام تصميم بالألوان والخطوط والمكونات." },
        { q: "هل يمكن أن تصمموا فقط بدون برمجة؟", a: "نعم. نستطيع التصميم لمطوريك، أو نكمل معك ونبني المنتج." },
        { q: "هل تصممون للمستخدم العربي؟", a: "نعم. نصمم التنسيق من اليمين لليسار بشكل صحيح، وليس نسخة معكوسة من التصميم الإنجليزي." },
      ],
    },
  },
  erp: {
    en: {
      metaTitle: "Custom ERP System Development in Egypt",
      metaDescription:
        "DEFAULT builds custom ERP systems in Egypt for sales, purchasing, inventory, HR, payroll, accounting and reports, shaped around how your business works.",
      h1: "Custom ERP systems in Egypt",
      intro: [
        "Spreadsheets, paper and separate programs slow a growing business down. We build one ERP system that connects your sales, purchasing, inventory, HR and accounting, so everyone works from the same numbers.",
        "Instead of forcing your team into a ready-made package, we shape the system around the way your business actually works, and add modules as you grow. We have built our own ERP product, DEFAULT ERP, and use what we learned on every project.",
      ],
      forWho: [
        "Factories and workshops tracking materials, production and stock",
        "Distributors and shops managing sales, purchasing and branches",
        "Companies moving from Excel to one connected system",
        "Businesses whose ready-made ERP does not fit the way they work",
      ],
      faqs: [
        { q: "Why a custom ERP instead of a ready-made one?", a: "A custom system follows your workflow, includes only what you use, and grows with you, with no per-user licence fees for features you do not need." },
        { q: "Which modules can the system include?", a: "Sales, purchasing, inventory, production, HR, payroll, accounting, reports and dashboards, plus roles and permissions for your team." },
        { q: "Can we start with part of the system?", a: "Yes. We usually start with the modules that save you the most time and add the rest in phases." },
        { q: "Is the system in Arabic?", a: "Yes. The system can be in Arabic, English or both, and works in the browser on any computer or tablet." },
      ],
    },
    ar: {
      metaTitle: "برمجة أنظمة ERP مخصصة في مصر",
      metaDescription:
        "ديفولت تبرمج أنظمة ERP مخصصة في مصر للمبيعات والمشتريات والمخزون والموارد البشرية والرواتب والحسابات والتقارير، مصممة حسب طريقة عمل شركتك.",
      h1: "أنظمة ERP مخصصة في مصر",
      intro: [
        "الإكسل والورق والبرامج المنفصلة تبطئ أي شركة تكبر. نبني نظام ERP واحدًا يربط المبيعات والمشتريات والمخزون والموارد البشرية والحسابات، ليعمل الجميع على نفس الأرقام.",
        "بدل أن نجبر فريقك على برنامج جاهز، نصمم النظام حول طريقة عملك الفعلية ونضيف وحدات جديدة مع نموك. بنينا منتج ERP خاصًا بنا، DEFAULT ERP، ونستخدم ما تعلمناه منه في كل مشروع.",
      ],
      forWho: [
        "المصانع والورش التي تتابع الخامات والإنتاج والمخزون",
        "الموزعون والمحلات التي تدير المبيعات والمشتريات والفروع",
        "الشركات التي تنتقل من الإكسل إلى نظام واحد مترابط",
        "الشركات التي لا يناسب نظامها الجاهز طريقة عملها",
      ],
      faqs: [
        { q: "لماذا نظام ERP مخصص بدل نظام جاهز؟", a: "النظام المخصص يتبع طريقة عملك، ويحتوي على ما تستخدمه فقط، وينمو معك، بدون رسوم ترخيص لكل مستخدم على مميزات لا تحتاجها." },
        { q: "ما الوحدات التي يمكن أن يشملها النظام؟", a: "المبيعات والمشتريات والمخزون والإنتاج والموارد البشرية والرواتب والحسابات والتقارير ولوحات التحكم، مع أدوار وصلاحيات لفريقك." },
        { q: "هل يمكن أن نبدأ بجزء من النظام؟", a: "نعم. عادة نبدأ بالوحدات التي توفر لك أكبر وقت، ونضيف الباقي على مراحل." },
        { q: "هل النظام بالعربي؟", a: "نعم. يمكن أن يكون النظام بالعربي أو الإنجليزي أو الاثنين، ويعمل من المتصفح على أي كمبيوتر أو تابلت." },
      ],
    },
  },
  saas: {
    en: {
      metaTitle: "SaaS Product Development in Egypt",
      metaDescription:
        "DEFAULT builds SaaS products in Egypt: MVPs, user accounts and teams, subscriptions, billing with local payment gateways, and dashboards built to scale.",
      h1: "SaaS product development in Egypt",
      intro: [
        "Have an idea for software people pay for every month? We turn it into a working SaaS product, starting with a focused first version you can put in front of real customers quickly.",
        "We build the product and everything around it: sign-up, teams and roles, subscriptions and billing with payment gateways that work in Egypt, an admin dashboard, and the infrastructure to grow.",
      ],
      forWho: [
        "Founders validating a software idea with a first version (MVP)",
        "Companies turning an internal tool into a product they can sell",
        "Businesses moving customers from one-off software to subscriptions",
      ],
      faqs: [
        { q: "What is an MVP and why start with one?", a: "A minimum viable product is the smallest version that solves the main problem for real users. It lets you test the idea and get feedback before investing in everything else." },
        { q: "Can customers pay by card in Egypt?", a: "Yes. We integrate payment gateways that work in Egypt and the region, such as Paymob, as well as international ones when you sell abroad." },
        { q: "Will the product handle growth?", a: "We build it to scale from the start, with a clean structure, monitoring and backups, so more customers do not mean a rewrite." },
      ],
    },
    ar: {
      metaTitle: "تطوير منتجات SaaS في مصر",
      metaDescription:
        "ديفولت تطوّر منتجات SaaS في مصر: نسخة أولى MVP، وحسابات وفرق، واشتراكات، ودفع عبر بوابات دفع محلية، ولوحات تحكم قابلة للتوسع.",
      h1: "تطوير منتجات SaaS في مصر",
      intro: [
        "لديك فكرة لبرنامج يدفع الناس اشتراكه كل شهر؟ نحوّلها إلى منتج SaaS يعمل، ونبدأ بنسخة أولى مركزة تضعها أمام عملاء حقيقيين بسرعة.",
        "نبني المنتج وكل ما حوله: التسجيل، والفرق والصلاحيات، والاشتراكات والفوترة عبر بوابات دفع تعمل في مصر، ولوحة تحكم، وبنية تتحمل النمو.",
      ],
      forWho: [
        "أصحاب الأفكار الذين يختبرون فكرتهم بنسخة أولى (MVP)",
        "الشركات التي تحوّل أداة داخلية إلى منتج تبيعه",
        "الشركات التي تنقل عملاءها من برنامج يُشترى مرة واحدة إلى اشتراك",
      ],
      faqs: [
        { q: "ما هي النسخة الأولى MVP ولماذا نبدأ بها؟", a: "هي أصغر نسخة تحل المشكلة الأساسية لمستخدمين حقيقيين. تتيح لك اختبار الفكرة وأخذ الآراء قبل الاستثمار في كل شيء." },
        { q: "هل يستطيع العملاء الدفع بالكارت في مصر؟", a: "نعم. نربط بوابات دفع تعمل في مصر والمنطقة مثل Paymob، وبوابات عالمية إذا كنت تبيع خارج مصر." },
        { q: "هل سيتحمل المنتج النمو؟", a: "نبنيه قابلًا للتوسع من البداية، بهيكل منظم ومراقبة ونسخ احتياطي، حتى لا تعني زيادة العملاء إعادة البناء من الصفر." },
      ],
    },
  },
  support: {
    en: {
      metaTitle: "Website & App Maintenance and Technical Support in Egypt",
      metaDescription:
        "DEFAULT keeps websites, apps and systems in Egypt running: bug fixes, updates, monitoring, backups and new features, including systems we did not build.",
      h1: "Technical support and maintenance in Egypt",
      intro: [
        "Software needs care after launch. We keep your website, app or system updated, secure and running, and help fast when something needs attention.",
        "We support systems we built and systems we did not. We start by reviewing what you have, fix what is urgent, then keep it healthy on a monthly plan.",
      ],
      forWho: [
        "Businesses whose developer or agency is no longer available",
        "Companies that need someone responsible for updates and backups",
        "Products that need new features added steadily after launch",
      ],
      faqs: [
        { q: "Do you support systems you did not build?", a: "Yes. We review the code and setup first, tell you honestly what we find, and then take over the maintenance." },
        { q: "What does a support plan include?", a: "Bug fixes, security and software updates, monitoring, backups and a set number of hours for small improvements each month." },
        { q: "How fast do you respond?", a: "We agree the response time with you in the support plan, with faster handling for anything that stops your business." },
      ],
    },
    ar: {
      metaTitle: "صيانة مواقع وتطبيقات ودعم فني في مصر",
      metaDescription:
        "ديفولت تحافظ على مواقع وتطبيقات وأنظمة الشركات في مصر: إصلاح الأخطاء والتحديثات والمراقبة والنسخ الاحتياطي ومميزات جديدة، حتى للأنظمة التي لم نبنها.",
      h1: "الدعم الفني وصيانة المواقع والتطبيقات في مصر",
      intro: [
        "البرامج تحتاج رعاية بعد الإطلاق. نحافظ على موقعك أو تطبيقك أو نظامك محدثًا وآمنًا ويعمل، ونساعدك بسرعة عند الحاجة.",
        "ندعم الأنظمة التي بنيناها والتي لم نبنها. نبدأ بمراجعة ما لديك، ونصلح العاجل، ثم نحافظ عليه بخطة شهرية.",
      ],
      forWho: [
        "الشركات التي لم يعد مطورها أو شركتها السابقة متاحًا",
        "الشركات التي تحتاج مسؤولًا عن التحديثات والنسخ الاحتياطي",
        "المنتجات التي تحتاج إضافة مميزات جديدة باستمرار بعد الإطلاق",
      ],
      faqs: [
        { q: "هل تدعمون أنظمة لم تبنوها؟", a: "نعم. نراجع الكود والإعدادات أولًا، ونخبرك بصراحة بما وجدناه، ثم نتولى الصيانة." },
        { q: "ماذا تشمل خطة الدعم؟", a: "إصلاح الأخطاء، وتحديثات الأمان والبرامج، والمراقبة، والنسخ الاحتياطي، وعدد ساعات شهري للتحسينات الصغيرة." },
        { q: "ما سرعة الاستجابة؟", a: "نتفق معك على وقت الاستجابة في خطة الدعم، مع أولوية لأي مشكلة توقف عملك." },
      ],
    },
  },
};

export const serviceKeys = Object.keys(serviceSlugs) as ServiceKey[];

export function serviceBySlug(slug: string): ServiceKey | undefined {
  return serviceKeys.find((k) => serviceSlugs[k] === slug);
}
