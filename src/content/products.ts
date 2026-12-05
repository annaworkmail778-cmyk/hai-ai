import type { Locale } from "@/i18n/config";

/**
 * RISEUP's three systems, shown on the homepage and as portfolio pages (/[lang]/work/<slug>).
 *
 * Honesty rules for this file:
 * - Every screenshot and video is the real demo app with fictional data (apps/ in this repository).
 * - Integrations are never described as connected. No prices, statistics or client results.
 */

export type ProductId = "real-estate" | "hotel" | "restaurant";

export type ProductCopy = {
  industry: string;
  name: string;
  /** One line under the name. */
  tagline: string;
  /** Two or three sentences. */
  summary: string;
  /** Short benefit bullets for the homepage. */
  highlights: string[];
  /** "Before" pains, plain language. */
  problems: string[];
  features: Array<{ title: string; text: string }>;
  /** Captions for the gallery images, in gallery order. */
  captions: string[];
  /** Who uses it inside the business. */
  roles: string[];
};

export type Product = {
  id: ProductId;
  slug: string;
  video: { src: string; poster: string };
  /** Wide screenshots (1600×1000), in gallery order. The first is the cover. */
  gallery: string[];
  /** Phone screenshot (780×1688). */
  mobile: string;
  copy: Record<Locale, ProductCopy>;
};

const p = (id: ProductId, name: string) => `/products/${id}/${name}`;

export const products: Product[] = [
  {
    id: "real-estate",
    slug: "real-estate-revenue-desk",
    video: { src: p("real-estate", "tour.mp4"), poster: p("real-estate", "tour-poster.jpg") },
    gallery: [p("real-estate", "dashboard.webp"), p("real-estate", "leads.webp"), p("real-estate", "properties.webp"), p("real-estate", "analytics.webp")],
    mobile: p("real-estate", "mobile.webp"),
    copy: {
      hy: {
        industry: "Անշարժ գույքի գործակալություններ",
        name: "RISEUP Revenue Desk",
        tagline: "Ամեն հայտ՝ իր պատասխանատուով, ամեն գործարք՝ աչքի առաջ։",
        summary:
          "Հաճախորդները, գույքերը, դիտումները և գործարքները մեկ համակարգում են, ոչ թե գործակալների հեռախոսներում։ Ղեկավարը մեկ էկրանին տեսնում է, թե ով է սպասում պատասխանի, որ գործակալն է պատասխանատու և ինչ միջնորդավճար է սպասվում։",
        highlights: ["Հայտեր, հաճախորդներ և հաջորդ քայլեր", "Գույքերի բազա՝ համապատասխանեցմամբ", "Դիտումների օրացույց և գործարքներ", "Թիմ և վերլուծություն ղեկավարի համար"],
        problems: [
          "Հաճախորդների պատմությունը մնում է գործակալների հեռախոսներում և հեռանում է նրանց հետ։",
          "Հայտը մնում է անպատասխան, և ոչ ոք չգիտի, որ հաճախորդը սպասում է։",
          "Ղեկավարը չգիտի, քանի դիտում կա այսօր և ինչ գործարքներ են ընթացքի մեջ։",
        ],
        features: [
          { title: "Հայտեր և հաճախորդներ", text: "Ցանկ և կանբան, աղբյուրը, կարիքը, բյուջեն, պատասխանատու գործակալը և հաջորդ քայլը։" },
          { title: "Գույքերի բազա", text: "Լուսանկարներ, պարամետրեր, կարգավիճակ և համապատասխան հաճախորդների ավտոմատ ընտրություն։" },
          { title: "Դիտումներ", text: "Օրացույց, հաստատում, արդյունք և հաջորդ քայլ յուրաքանչյուր դիտումից հետո։" },
          { title: "Գործարքներ և միջնորդավճար", text: "Գործարքի փուլերը, ակնկալվող և հաստատված միջնորդավճարը։" },
          { title: "Հիշեցումներ", text: "Առաջադրանքներ և ժամկետներ, որ ոչ մի հաճախորդ չմոռացվի։" },
          { title: "Թիմ և վերլուծություն", text: "Յուրաքանչյուր գործակալի աշխատանքը, հայտերի աղբյուրներն ու փոխարկումը։" },
        ],
        captions: ["Ղեկավարի վահանակ", "Հաճախորդներ և հայտեր", "Գույքերի բազա", "Վերլուծություն"],
        roles: ["Ղեկավար", "Գործակալ", "Ադմինիստրատոր"],
      },
      ru: {
        industry: "Агентства недвижимости",
        name: "RISEUP Revenue Desk",
        tagline: "У каждой заявки есть ответственный, каждая сделка на виду.",
        summary:
          "Клиенты, объекты, показы и сделки в одной системе, а не в телефонах агентов. Руководитель на одном экране видит, кто ждёт ответа, какой агент отвечает и какая комиссия ожидается.",
        highlights: ["Заявки, клиенты и следующие шаги", "База объектов с подбором", "Календарь показов и сделки", "Команда и аналитика для руководителя"],
        problems: [
          "История клиентов остаётся в телефонах агентов и уходит вместе с ними.",
          "Заявка остаётся без ответа, и никто не знает, что клиент ждёт.",
          "Руководитель не знает, сколько показов сегодня и какие сделки в работе.",
        ],
        features: [
          { title: "Заявки и клиенты", text: "Список и канбан: источник, потребность, бюджет, ответственный агент и следующий шаг." },
          { title: "База объектов", text: "Фото, параметры, статус и автоматический подбор подходящих клиентов." },
          { title: "Показы", text: "Календарь, подтверждение, результат и следующий шаг после каждого показа." },
          { title: "Сделки и комиссия", text: "Этапы сделки, ожидаемая и подтверждённая комиссия." },
          { title: "Напоминания", text: "Задачи и сроки, чтобы ни один клиент не был забыт." },
          { title: "Команда и аналитика", text: "Работа каждого агента, источники заявок и конверсия." },
        ],
        captions: ["Панель руководителя", "Клиенты и заявки", "База объектов", "Аналитика"],
        roles: ["Руководитель", "Агент", "Администратор"],
      },
      en: {
        industry: "Real estate agencies",
        name: "RISEUP Revenue Desk",
        tagline: "Every lead has an owner. Every deal is in view.",
        summary:
          "Clients, properties, viewings and deals live in one system, not in agents' phones. On one screen the owner sees who is waiting for an answer, which agent is responsible and what commission is expected.",
        highlights: ["Leads, clients and next steps", "Property base with matching", "Viewing calendar and deals", "Team and analytics for the owner"],
        problems: [
          "Client history stays in agents' phones and leaves with them.",
          "A lead goes unanswered and nobody knows the client is waiting.",
          "The owner does not know how many viewings there are today or which deals are in progress.",
        ],
        features: [
          { title: "Leads and clients", text: "List and kanban: source, need, budget, responsible agent and next step." },
          { title: "Property base", text: "Photos, details, status and automatic matching with suitable clients." },
          { title: "Viewings", text: "Calendar, confirmation, outcome and a next step after every viewing." },
          { title: "Deals and commission", text: "Deal stages, expected and confirmed commission." },
          { title: "Reminders", text: "Tasks and deadlines so no client is forgotten." },
          { title: "Team and analytics", text: "Each agent's work, lead sources and conversion." },
        ],
        captions: ["Owner dashboard", "Clients and leads", "Property base", "Analytics"],
        roles: ["Owner", "Agent", "Administrator"],
      },
    },
  },
  {
    id: "hotel",
    slug: "hotel-os",
    video: { src: p("hotel", "tour.mp4"), poster: p("hotel", "tour-poster.jpg") },
    gallery: [p("hotel", "dashboard.webp"), p("hotel", "site.webp"), p("hotel", "calendar.webp"), p("hotel", "inbox.webp")],
    mobile: p("hotel", "mobile.webp"),
    copy: {
      hy: {
        industry: "Հյուրանոցներ",
        name: "RISEUP Hotel OS",
        tagline: "Ամրագրումներ, հյուրեր և թիմ՝ մեկ համակարգում։",
        summary:
          "Հյուրանոցի կայք՝ ամրագրման հայտով, կառավարման վահանակ, համարների օրացույց, հյուրերի հաղորդագրություններ, հավաքարարություն և թիմի առաջադրանքներ։ Ղեկավարը տեսնում է զբաղվածությունը, եկամուտը և այն, ինչ պահանջում է ուշադրություն։",
        highlights: ["Կայք և ամրագրման հայտեր", "Համարների օրացույց և ամրագրումներ", "Հյուրերի հաղորդագրություններ մեկ տեղում", "Հավաքարարություն, նորոգում և թիմ"],
        problems: [
          "Ամրագրումները ցրված են Booking-ում, զանգերում և Instagram-ում։",
          "Հյուրերի հարցերին պատասխանում են ուշ կամ մոռանում են։",
          "Հավաքարարությունն ու նորոգումը պլանավորվում են բանավոր։",
        ],
        features: [
          { title: "Հյուրանոցի կայք", text: "Համարներ, առաջարկներ, ամրագրման հայտ՝ հայերեն, ռուսերեն և անգլերեն։ Վճարում չի կատարվում, հայտը հաստատում է անձնակազմը։" },
          { title: "Ամրագրումներ և օրացույց", text: "Բոլոր ամրագրումները մեկ օրացույցում, ժամանում, մեկնում և համարների կարգավիճակ։" },
          { title: "Հաղորդագրություններ", text: "Հյուրերի հարցերը մեկ ցանկում, պատասխանի սևագրեր և պատասխանատու։ Ալիքները դեմոյում սիմուլյացիա են։" },
          { title: "Հավաքարարություն և նորոգում", text: "Մեկնումից հետո մաքրման առաջադրանք, խնդիրների գրանցում և կատարման վերահսկում։" },
          { title: "Ռեստորան և ծառայություններ", text: "Պատվերներ համարից, QR ծառայություններ և խոհանոցի էկրան։" },
          { title: "Վերլուծություն", text: "Զբաղվածություն, ADR, RevPAR և եկամուտ՝ բանաձևերով, որոնք կարելի է ստուգել։" },
        ],
        captions: ["Կառավարման վահանակ", "Հյուրանոցի կայք", "Համարների օրացույց", "Հաղորդագրություններ"],
        roles: ["Ղեկավար", "Ընդունարան", "Հավաքարարություն", "Խոհանոց"],
      },
      ru: {
        industry: "Гостиницы",
        name: "RISEUP Hotel OS",
        tagline: "Бронирования, гости и команда в одной системе.",
        summary:
          "Сайт отеля с заявкой на бронирование, панель управления, календарь номеров, сообщения гостей, уборка и задачи команды. Руководитель видит загрузку, доход и то, что требует внимания.",
        highlights: ["Сайт и заявки на бронирование", "Календарь номеров и бронирования", "Сообщения гостей в одном месте", "Уборка, ремонт и команда"],
        problems: [
          "Бронирования разбросаны по Booking, звонкам и Instagram.",
          "На вопросы гостей отвечают поздно или забывают.",
          "Уборку и ремонт планируют на словах.",
        ],
        features: [
          { title: "Сайт отеля", text: "Номера, предложения, заявка на бронирование на армянском, русском и английском. Оплаты нет, заявку подтверждает персонал." },
          { title: "Бронирования и календарь", text: "Все бронирования в одном календаре: заезды, выезды и статусы номеров." },
          { title: "Сообщения", text: "Вопросы гостей в одном списке, черновики ответов и ответственный. Каналы в демо — симуляция." },
          { title: "Уборка и ремонт", text: "Задача на уборку после выезда, учёт неисправностей и контроль выполнения." },
          { title: "Ресторан и услуги", text: "Заказы из номера, QR-услуги и экран кухни." },
          { title: "Аналитика", text: "Загрузка, ADR, RevPAR и доход по формулам, которые можно проверить." },
        ],
        captions: ["Панель управления", "Сайт отеля", "Календарь номеров", "Сообщения"],
        roles: ["Руководитель", "Ресепшн", "Хаускипинг", "Кухня"],
      },
      en: {
        industry: "Hotels",
        name: "RISEUP Hotel OS",
        tagline: "Bookings, guests and staff in one system.",
        summary:
          "A hotel website with booking requests, a management dashboard, a room calendar, guest messages, housekeeping and staff tasks. The owner sees occupancy, revenue and what needs attention.",
        highlights: ["Website and booking requests", "Room calendar and reservations", "Guest messages in one place", "Housekeeping, maintenance and staff"],
        problems: [
          "Bookings are spread across Booking.com, phone calls and Instagram.",
          "Guest questions get answered late, or not at all.",
          "Housekeeping and repairs are planned by word of mouth.",
        ],
        features: [
          { title: "Hotel website", text: "Rooms, offers and a booking request in Armenian, Russian and English. No payment is taken; staff confirm the request." },
          { title: "Reservations and calendar", text: "All reservations in one calendar: arrivals, departures and room status." },
          { title: "Messages", text: "Guest questions in one list, reply drafts and an owner for each. Channels are simulated in the demo." },
          { title: "Housekeeping and maintenance", text: "A cleaning task after each checkout, issue reports and follow-up." },
          { title: "Restaurant and services", text: "Room-service orders, QR services and a kitchen display." },
          { title: "Analytics", text: "Occupancy, ADR, RevPAR and revenue, with formulas you can check." },
        ],
        captions: ["Management dashboard", "Hotel website", "Room calendar", "Messages"],
        roles: ["Owner", "Front desk", "Housekeeping", "Kitchen"],
      },
    },
  },
  {
    id: "restaurant",
    slug: "restaurant-os",
    video: { src: p("restaurant", "tour.mp4"), poster: p("restaurant", "tour-poster.jpg") },
    gallery: [p("restaurant", "dashboard.webp"), p("restaurant", "site.webp"), p("restaurant", "floor.webp"), p("restaurant", "kds.webp")],
    mobile: p("restaurant", "mobile.webp"),
    copy: {
      hy: {
        industry: "Ռեստորաններ",
        name: "RISEUP Restaurant OS",
        tagline: "Սրահը, խոհանոցը և ամրագրումները՝ նույն էկրանին։",
        summary:
          "Ռեստորանի կայք՝ մենյուով և ամրագրմամբ, QR պատվեր սեղանից, սրահի պլան, մատուցողի էկրան և խոհանոցի էկրան։ Ղեկավարը տեսնում է վաճառքը, ինքնարժեքը, պահեստը և թիմի աշխատանքը։",
        highlights: ["Կայք, մենյու և ամրագրում", "QR պատվեր սեղանից", "Սրահ, մատուցող և խոհանոց", "Պահեստ, ինքնարժեք և վերլուծություն"],
        problems: [
          "Պատվերները կորչում են մատուցողի և խոհանոցի միջև։",
          "Ամրագրումները գրվում են տետրում կամ հեռախոսում։",
          "Ղեկավարը չգիտի իրական ինքնարժեքը և ինչ է պակասում պահեստում։",
        ],
        features: [
          { title: "Կայք և ամրագրում", text: "Մենյու, սեղանի ամրագրում և պատվեր՝ երեք լեզվով։" },
          { title: "QR պատվեր", text: "Հյուրը սկանավորում է սեղանի QR-ը և պատվիրում առանց հավելվածի։" },
          { title: "Սրահի պլան և մատուցող", text: "Սեղանների կարգավիճակ, պատվերներ, հաշիվ և հյուրի խնդրանքներ։" },
          { title: "Խոհանոցի էկրան", text: "Պատվերները ըստ ժամանակի և բաժնի, պատրաստ լինելու նշում։" },
          { title: "Մենյու, բաղադրատոմս և պահեստ", text: "Ինքնարժեք, մնացորդներ, գնումների առաջարկ և հաստատում։" },
          { title: "Վերլուծություն", text: "Վաճառք, միջին հաշիվ, ամենավաճառվող ուտեստներ և թիմի աշխատանք։" },
        ],
        captions: ["Ղեկավարի վահանակ", "Ռեստորանի կայք", "Սրահի պլան", "Խոհանոցի էկրան"],
        roles: ["Ղեկավար", "Հոսթես", "Մատուցող", "Խոհանոց"],
      },
      ru: {
        industry: "Рестораны",
        name: "RISEUP Restaurant OS",
        tagline: "Зал, кухня и бронирования на одном экране.",
        summary:
          "Сайт ресторана с меню и бронированием, QR-заказ со стола, план зала, экран официанта и экран кухни. Руководитель видит продажи, себестоимость, склад и работу команды.",
        highlights: ["Сайт, меню и бронирование", "QR-заказ со стола", "Зал, официант и кухня", "Склад, себестоимость и аналитика"],
        problems: [
          "Заказы теряются между официантом и кухней.",
          "Бронирования записывают в тетрадь или в телефон.",
          "Руководитель не знает реальную себестоимость и чего не хватает на складе.",
        ],
        features: [
          { title: "Сайт и бронирование", text: "Меню, бронирование стола и заказ на трёх языках." },
          { title: "QR-заказ", text: "Гость сканирует QR стола и заказывает без приложения." },
          { title: "План зала и официант", text: "Статусы столов, заказы, счёт и просьбы гостей." },
          { title: "Экран кухни", text: "Заказы по времени и цехам, отметка о готовности." },
          { title: "Меню, техкарты и склад", text: "Себестоимость, остатки, предложение закупки и утверждение." },
          { title: "Аналитика", text: "Продажи, средний чек, популярные блюда и работа команды." },
        ],
        captions: ["Панель руководителя", "Сайт ресторана", "План зала", "Экран кухни"],
        roles: ["Руководитель", "Хостес", "Официант", "Кухня"],
      },
      en: {
        industry: "Restaurants",
        name: "RISEUP Restaurant OS",
        tagline: "The floor, the kitchen and bookings on one screen.",
        summary:
          "A restaurant website with menu and booking, QR ordering from the table, a floor plan, a waiter screen and a kitchen display. The owner sees sales, food cost, stock and how the team is doing.",
        highlights: ["Website, menu and booking", "QR ordering from the table", "Floor, waiters and kitchen", "Stock, food cost and analytics"],
        problems: [
          "Orders get lost between the waiter and the kitchen.",
          "Bookings are written in a notebook or on a phone.",
          "The owner does not know the real food cost or what is running out.",
        ],
        features: [
          { title: "Website and booking", text: "Menu, table booking and ordering in three languages." },
          { title: "QR ordering", text: "Guests scan the table's QR code and order without an app." },
          { title: "Floor plan and waiters", text: "Table status, orders, the bill and guest requests." },
          { title: "Kitchen display", text: "Orders by time and station, with a ready mark." },
          { title: "Menu, recipes and stock", text: "Food cost, stock levels, purchase suggestions and approval." },
          { title: "Analytics", text: "Sales, average bill, best sellers and team performance." },
        ],
        captions: ["Owner dashboard", "Restaurant website", "Floor plan", "Kitchen display"],
        roles: ["Owner", "Host", "Waiter", "Kitchen"],
      },
    },
  },
];

export const getProduct = (slug: string) => products.find((x) => x.slug === slug);

/** Interface copy for the homepage and the product pages. */
export const productUi: Record<
  Locale,
  {
    heroEyebrow: string;
    heroTitle: [string, string];
    heroText: string;
    ctaDemo: string;
    ctaWork: string;
    productsEyebrow: string;
    productsTitle: string;
    viewProject: string;
    status: string;
    howEyebrow: string;
    howTitle: string;
    how: Array<{ title: string; text: string }>;
    whyEyebrow: string;
    whyTitle: string;
    why: Array<{ title: string; text: string }>;
    otherEyebrow: string;
    otherTitle: string;
    otherText: string;
    otherLink: string;
    problemsTitle: string;
    featuresTitle: string;
    galleryTitle: string;
    rolesTitle: string;
    honesty: string;
    nextProduct: string;
    backToWork: string;
    pageCtaTitle: string;
    pageCtaText: string;
    workTitle: string;
    workIntro: string;
    otherProjects: string;
  }
> = {
  hy: {
    heroEyebrow: "RISEUP · Երևան",
    heroTitle: ["Կառավարման համակարգեր", "անշարժ գույքի, հյուրանոցների և ռեստորանների համար"],
    heroText: "Հաճախորդներ, ամրագրումներ, թիմ և հաշվետվություններ՝ մեկ տեղում։ Մենք կարգավորում ենք համակարգը ձեր բիզնեսի համար, սովորեցնում ենք թիմին և ուղեկցում ենք գործարկումից հետո։",
    ctaDemo: "Պատվիրել ցուցադրություն",
    ctaWork: "Դիտել համակարգերը",
    productsEyebrow: "Պորտֆոլիո",
    productsTitle: "Երեք համակարգ՝ երեք ոլորտի համար",
    viewProject: "Դիտել նախագիծը",
    status: "Աշխատող դեմո · պիլոտային ծրագիր",
    howEyebrow: "Ինչպես ենք աշխատում",
    howTitle: "Ցուցադրությունից մինչև գործարկում",
    how: [
      { title: "Ցուցադրություն", text: "30 րոպեում ցույց ենք տալիս համակարգը ձեր ոլորտի իրական սցենարներով և լսում ենք ձեր խնդիրները։" },
      { title: "Կարգավորում", text: "Համակարգը հարմարեցնում ենք ձեր բիզնեսին՝ թիմ, դերեր, գույքեր կամ համարներ, մենյու և աշխատանքային քայլեր։" },
      { title: "Գործարկում և ուղեկցում", text: "Սովորեցնում ենք թիմին, միասին սկսում ենք աշխատել և շարունակում ենք բարելավել համակարգը։" },
    ],
    whyEyebrow: "Ինչու RISEUP",
    whyTitle: "Պարզ, ազնիվ և տեղական",
    why: [
      { title: "Ստեղծված Հայաստանի համար", text: "Հայերեն, ռուսերեն և անգլերեն ինտերֆեյս, տեղական աշխատանքային սովորույթներ։" },
      { title: "Մենք ենք կարգավորում", text: "Դուք չեք մնում մենակ ծրագրի հետ։ Կարգավորումը, ուսուցումը և աջակցությունը մեր վրա են։" },
      { title: "Ցույց ենք տալիս միայն իրականը", text: "Դեմոյում ամեն ինչ աշխատում է։ Ինտեգրումները միացնում ենք միայն տեխնիկական ստուգումից հետո։" },
      { title: "Տվյալները ձերն են", text: "Ձեր հաճախորդների և գործարքների տվյալները պատկանում են ձեզ և կարող են արտահանվել։" },
    ],
    otherEyebrow: "Նաև",
    otherTitle: "Կայքեր, մարքեթինգ և AI ադմինիստրատոր",
    otherText: "Փոքր բիզնեսների համար նաև պատրաստում ենք կայքեր, Instagram և Google մարքեթինգ, AI ադմինիստրատոր և պատվերների համակարգ։",
    otherLink: "Մյուս աշխատանքները",
    problemsTitle: "Ինչ խնդիր է լուծում",
    featuresTitle: "Ինչ կա համակարգում",
    galleryTitle: "Էկրաններ",
    rolesTitle: "Ով է օգտագործում",
    honesty: "Էկրանները իրական դեմո համակարգից են՝ հորինված տվյալներով։ Արտաքին ինտեգրումները (Instagram, WhatsApp, Booking.com և այլն) դեմոյում սիմուլյացիա են և միացվում են յուրաքանչյուր բիզնեսի համար առանձին՝ տեխնիկական ստուգումից հետո։",
    nextProduct: "Հաջորդ համակարգը",
    backToWork: "Պորտֆոլիո",
    pageCtaTitle: "Ցանկանու՞մ եք տեսնել այն ձեր բիզնեսի օրինակով",
    pageCtaText: "Գրեք մեզ, և մենք կկազմակերպենք 30 րոպեանոց անհատական ցուցադրություն։",
    workTitle: "Պորտֆոլիո",
    workIntro: "Երեք կառավարման համակարգ, որոնք մենք ստեղծել ենք անշարժ գույքի գործակալությունների, հյուրանոցների և ռեստորանների համար, և մյուս նախագծերը։",
    otherProjects: "Մյուս նախագծերը",
  },
  ru: {
    heroEyebrow: "RISEUP · Ереван",
    heroTitle: ["Системы управления", "для агентств недвижимости, гостиниц и ресторанов"],
    heroText: "Клиенты, бронирования, команда и отчёты в одном месте. Мы настраиваем систему под ваш бизнес, обучаем команду и сопровождаем после запуска.",
    ctaDemo: "Заказать демонстрацию",
    ctaWork: "Смотреть системы",
    productsEyebrow: "Портфолио",
    productsTitle: "Три системы для трёх отраслей",
    viewProject: "Смотреть проект",
    status: "Рабочее демо · пилотная программа",
    howEyebrow: "Как мы работаем",
    howTitle: "От демонстрации до запуска",
    how: [
      { title: "Демонстрация", text: "За 30 минут показываем систему на реальных сценариях вашей отрасли и слушаем ваши задачи." },
      { title: "Настройка", text: "Настраиваем систему под ваш бизнес: команда, роли, объекты или номера, меню и рабочие процессы." },
      { title: "Запуск и сопровождение", text: "Обучаем команду, вместе начинаем работать и продолжаем улучшать систему." },
    ],
    whyEyebrow: "Почему RISEUP",
    whyTitle: "Просто, честно и локально",
    why: [
      { title: "Создано для Армении", text: "Интерфейс на армянском, русском и английском, местные рабочие привычки." },
      { title: "Мы настраиваем", text: "Вы не остаётесь один на один с программой. Настройка, обучение и поддержка на нас." },
      { title: "Показываем только реальное", text: "В демо всё работает. Интеграции подключаем только после технической проверки." },
      { title: "Данные ваши", text: "Данные о клиентах и сделках принадлежат вам и могут быть выгружены." },
    ],
    otherEyebrow: "Также",
    otherTitle: "Сайты, маркетинг и AI-администратор",
    otherText: "Для малого бизнеса мы также делаем сайты, маркетинг в Instagram и Google, AI-администратора и систему заказов.",
    otherLink: "Другие работы",
    problemsTitle: "Какую проблему решает",
    featuresTitle: "Что есть в системе",
    galleryTitle: "Экраны",
    rolesTitle: "Кто пользуется",
    honesty: "Экраны взяты из реальной демо-системы с вымышленными данными. Внешние интеграции (Instagram, WhatsApp, Booking.com и др.) в демо — симуляция; их подключают для каждого бизнеса отдельно после технической проверки.",
    nextProduct: "Следующая система",
    backToWork: "Портфолио",
    pageCtaTitle: "Хотите увидеть её на примере вашего бизнеса?",
    pageCtaText: "Напишите нам, и мы проведём индивидуальную демонстрацию на 30 минут.",
    workTitle: "Портфолио",
    workIntro: "Три системы управления, которые мы создали для агентств недвижимости, гостиниц и ресторанов, и другие проекты.",
    otherProjects: "Другие проекты",
  },
  en: {
    heroEyebrow: "RISEUP · Yerevan",
    heroTitle: ["Management systems", "for real estate agencies, hotels and restaurants"],
    heroText: "Clients, bookings, staff and reports in one place. We set the system up for your business, train your team and stay with you after launch.",
    ctaDemo: "Book a demo",
    ctaWork: "See the systems",
    productsEyebrow: "Portfolio",
    productsTitle: "Three systems for three industries",
    viewProject: "View project",
    status: "Working demo · pilot programme",
    howEyebrow: "How we work",
    howTitle: "From demo to launch",
    how: [
      { title: "Demo", text: "In 30 minutes we show the system on real scenarios from your industry and listen to what you need." },
      { title: "Setup", text: "We set it up for your business: team, roles, properties or rooms, menu and workflows." },
      { title: "Launch and support", text: "We train your team, start working together and keep improving the system." },
    ],
    whyEyebrow: "Why RISEUP",
    whyTitle: "Simple, honest and local",
    why: [
      { title: "Built for Armenia", text: "Armenian, Russian and English interface, local ways of working." },
      { title: "We set it up", text: "You are not left alone with software. Setup, training and support are on us." },
      { title: "We only show what is real", text: "Everything in the demo works. Integrations are connected only after a technical check." },
      { title: "Your data is yours", text: "Your client and deal data belongs to you and can be exported." },
    ],
    otherEyebrow: "Also",
    otherTitle: "Websites, marketing and an AI administrator",
    otherText: "For small businesses we also build websites, Instagram and Google marketing, an AI administrator and an order system.",
    otherLink: "Other work",
    problemsTitle: "The problem it solves",
    featuresTitle: "What is inside",
    galleryTitle: "Screens",
    rolesTitle: "Who uses it",
    honesty: "The screens come from the real demo system with fictional data. External integrations (Instagram, WhatsApp, Booking.com and others) are simulated in the demo and are connected for each business separately after a technical check.",
    nextProduct: "Next system",
    backToWork: "Portfolio",
    pageCtaTitle: "Want to see it with your business as the example?",
    pageCtaText: "Write to us and we will arrange a 30-minute personal demo.",
    workTitle: "Portfolio",
    workIntro: "Three management systems we built for real estate agencies, hotels and restaurants, plus our other projects.",
    otherProjects: "Other projects",
  },
};
