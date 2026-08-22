import { requestGigaChatJson } from "@/lib/gigachat-client";

export type Marketplace = "Ozon" | "Wildberries";

export type AuditRequest = {
  mode?: "audit";
  productUrl?: string;
  marketplace?: string;
  description?: string;
  reviews?: string;
  goal?: string;
};

export type CreateRequest = {
  mode?: "create";
  marketplace?: string;
  category?: string;
  productDescription?: string;
  benefits?: string;
  audience?: string;
  questions?: string;
};

export type AuditApiRequest = AuditRequest | CreateRequest;

export type InfographicSlide = {
  badge: string;
  headline: string;
  role: string;
  subheadline: string;
  visualDirection: string;
};

export type AuditResult = {
  confirmedFacts: string[];
  descriptionBullets: string[];
  descriptionLead: string;
  infographicSlides: InfographicSlide[];
  keywords: string[];
  missingFacts: string[];
  mode: "audit";
  priorityActions: string[];
  problems: string[];
  productName: string;
  score: number;
  seoTitle: string;
  verdict: string;
};

export type CreateResult = {
  confirmedFacts: string[];
  descriptionBullets: string[];
  descriptionLead: string;
  infographicSlides: InfographicSlide[];
  keywords: string[];
  longTailKeywords: string[];
  marketplaceFit: string;
  missingFacts: string[];
  mode: "create";
  objections: string[];
  positioning: string;
  productName: string;
  publicationChecklist: string[];
  seoTitle: string;
};

const marketplaces = new Set(["Ozon", "Wildberries"]);

export function validateAuditPayload(body: AuditApiRequest) {
  const mode = body.mode || "audit";

  if (!marketplaces.has(body.marketplace || "")) {
    return "Маркетплейс должен быть Ozon или Wildberries";
  }

  return mode === "create"
    ? validateCreateRequest(body as CreateRequest)
    : validateAuditRequest(body as AuditRequest);
}

export async function generateAuditResult(body: AuditRequest): Promise<AuditResult> {
  const draft = await requestGigaChatJson(buildAuditPrompt(body));
  const rawResult = await reviewOrUseDraft(buildAuditReviewPrompt(body, draft), draft);
  const productName = normalizeString(rawResult.productName) || "Товар";
  const result: AuditResult = {
    mode: "audit",
    productName,
    confirmedFacts: extractConfirmedFacts(getAuditSource(body)),
    score: normalizeScore(rawResult.score),
    verdict: normalizeString(rawResult.verdict),
    seoTitle: normalizeString(rawResult.seoTitle),
    descriptionLead: normalizeString(rawResult.descriptionLead),
    descriptionBullets: normalizeStringArray(rawResult.descriptionBullets, 6),
    keywords: normalizeStringArray(rawResult.keywords, 10),
    infographicSlides: normalizeSlides(rawResult.infographicSlides),
    problems: normalizeStringArray(rawResult.problems, 5),
    priorityActions: normalizeStringArray(rawResult.priorityActions, 5),
    missingFacts: uniqueStrings([
      ...normalizeStringArray(draft.missingFacts, 5),
      ...normalizeStringArray(rawResult.missingFacts, 5),
    ]),
  };
  return applyFactFirewall(result, getAuditSource(body));
}

export async function generateCreateResult(body: CreateRequest): Promise<CreateResult> {
  const draft = await requestGigaChatJson(buildCreatePrompt(body));
  const rawResult = await reviewOrUseDraft(buildCreateReviewPrompt(body, draft), draft);
  const productName = normalizeString(rawResult.productName) || "Товар";
  const result: CreateResult = {
    mode: "create",
    productName,
    confirmedFacts: extractConfirmedFacts(getCreateSource(body)),
    positioning: normalizeString(rawResult.positioning),
    marketplaceFit: normalizeString(rawResult.marketplaceFit),
    seoTitle: normalizeString(rawResult.seoTitle),
    descriptionLead: normalizeString(rawResult.descriptionLead),
    descriptionBullets: normalizeStringArray(rawResult.descriptionBullets, 6),
    keywords: normalizeStringArray(rawResult.keywords, 10),
    longTailKeywords: normalizeStringArray(rawResult.longTailKeywords, 6),
    infographicSlides: normalizeSlides(rawResult.infographicSlides),
    objections: normalizeStringArray(rawResult.objections, 4),
    missingFacts: uniqueStrings([
      ...normalizeStringArray(draft.missingFacts, 5),
      ...normalizeStringArray(rawResult.missingFacts, 5),
    ]),
    publicationChecklist: normalizeStringArray(rawResult.publicationChecklist, 5),
  };
  return applyFactFirewall(result, getCreateSource(body));
}

export function isValidAuditResult(result: unknown): result is AuditResult {
  const value = result as Partial<AuditResult>;
  return (
    value?.mode === "audit" &&
    typeof value.productName === "string" &&
    Array.isArray(value.confirmedFacts) &&
    typeof value.score === "number" &&
    typeof value.verdict === "string" &&
    typeof value.seoTitle === "string" &&
    typeof value.descriptionLead === "string" &&
    Array.isArray(value.descriptionBullets) &&
    Array.isArray(value.keywords) &&
    Array.isArray(value.infographicSlides) &&
    Array.isArray(value.problems) &&
    Array.isArray(value.priorityActions) &&
    Array.isArray(value.missingFacts)
  );
}

export function isValidCreateResult(result: unknown): result is CreateResult {
  const value = result as Partial<CreateResult>;
  return (
    value?.mode === "create" &&
    typeof value.productName === "string" &&
    Array.isArray(value.confirmedFacts) &&
    typeof value.positioning === "string" &&
    typeof value.marketplaceFit === "string" &&
    typeof value.seoTitle === "string" &&
    typeof value.descriptionLead === "string" &&
    Array.isArray(value.descriptionBullets) &&
    Array.isArray(value.keywords) &&
    Array.isArray(value.longTailKeywords) &&
    Array.isArray(value.infographicSlides) &&
    Array.isArray(value.objections) &&
    Array.isArray(value.missingFacts) &&
    Array.isArray(value.publicationChecklist)
  );
}

function validateAuditRequest(body: AuditRequest) {
  if (!body.description?.trim()) return "Вставьте название и описание карточки";
  if (body.productUrl && !isValidUrl(body.productUrl)) return "Укажите корректную ссылку на карточку";
  return "";
}

function validateCreateRequest(body: CreateRequest) {
  if (!body.category || !body.productDescription) {
    return "Укажите маркетплейс, категорию и название или краткое описание товара";
  }
  return "";
}

function buildAuditPrompt(body: AuditRequest) {
  const marketplaceRule = getMarketplaceRule(body.marketplace);
  return [
    "Ты работаешь как команда из трёх специалистов: senior SEO-редактор маркетплейсов, performance-копирайтер и арт-директор товарной инфографики.",
    "Твоя задача — не дать советы, а пересобрать карточку в готовый комплект, который продавец может сразу использовать.",
    "Каждая фраза должна быть привязана к фактам из входных данных. Запрещены общие слова вроде «высокое качество», «идеальный выбор», «стильный дизайн», если они не доказаны.",
    "Не выдумывай размеры, состав, сертификацию, безопасность, гарантию и сценарии применения. Неизвестное вынеси в missingFacts.",
    `Правило площадки: ${marketplaceRule}`,
    "Сначала найди главное обещание покупателю, затем перепиши контент. Заголовок — естественный и поисковый, без набивки синонимами.",
    "descriptionLead — 2 конкретных предложения. descriptionBullets — 5–7 коротких выгод в формате «свойство → польза».",
    "Создай ровно 5 слайдов инфографики. На каждом: роль слайда, заголовок до 6 слов, подзаголовок до 12 слов, короткий бейдж и только одну фотореалистичную сцену без текста, таблиц, скриншотов, отзывов и коллажей.",
    "Перед ответом проверь: можно ли заменить название товара на любое другое без потери смысла? Если да — перепиши конкретнее.",
    "Критическое правило: если характеристика перечислена в missingFacts, запрещено утверждать её наличие или отсутствие в любом другом поле, включая infographicSlides.",
    "Ответь строго JSON без markdown и текста вне JSON.",
    "Схема JSON:",
    '{"productName":"...","score":68,"verdict":"...","seoTitle":"...","descriptionLead":"...","descriptionBullets":["..."],"keywords":["..."],"infographicSlides":[{"role":"Обложка","headline":"...","subheadline":"...","badge":"...","visualDirection":"..."}],"problems":["..."],"priorityActions":["..."],"missingFacts":["..."]}',
    "",
    `Маркетплейс: ${body.marketplace}`,
    `Ссылка: ${body.productUrl?.trim() || "не указана"}`,
    `Цель: ${body.goal?.trim() || "увеличить понятность и конверсию"}`,
    `Текущая карточка: ${limitText(body.description, 5000)}`,
    `Отзывы и вопросы: ${limitText(body.reviews, 8000) || "не указаны"}`,
  ].join("\n");
}

function buildCreatePrompt(body: CreateRequest) {
  const marketplaceRule = getMarketplaceRule(body.marketplace);
  return [
    "Ты работаешь как команда из трёх специалистов: senior SEO-редактор маркетплейсов, performance-копирайтер и арт-директор товарной инфографики.",
    "Собери готовый к публикации комплект карточки. Пользователь ждёт результат агентского уровня, а не список банальных рекомендаций.",
    "Опирайся только на входные факты. Запрещены общие клише: «высокое качество», «лучший выбор», «подойдёт каждому», «стильный дизайн».",
    "Не выдумывай размеры, материал, сертификаты, BPA free, гарантию, комплектацию и свойства. Всё, чего не хватает для сильной карточки, перечисли в missingFacts.",
    `Правило площадки: ${marketplaceRule}`,
    "positioning — одно точное обещание конкретной аудитории. marketplaceFit — чем эта подача подходит выбранной площадке.",
    "SEO-заголовок должен начинаться с типа товара и главного признака. Без повторов, набивки ключами и оценочных слов.",
    "descriptionLead — 2 предложения, которые объясняют товар и основную пользу. descriptionBullets — 5–7 выгод в формате «факт → польза покупателю».",
    "keywords — 8–12 базовых релевантных фраз; longTailKeywords — 5–7 точных длинных запросов без выдуманных характеристик.",
    "Создай ровно 5 слайдов инфографики как связанную продающую историю: обложка, ключевая выгода, доказательства или комплектация, сценарий использования, снятие главного сомнения.",
    "Для каждого слайда дай headline до 6 слов, subheadline до 12 слов, badge до 3 слов и visualDirection для одной фотореалистичной сцены с конкретным фоном, светом и расположением товара. Запрещены таблицы, отзывы, скриншоты, схемы, текст внутри изображения и коллажи до/после.",
    "objections — короткие готовые ответы на реальные сомнения. publicationChecklist — только действия, без которых карточку опасно публиковать.",
    "Перед ответом проверь, что текст нельзя без изменений применить к другому товару.",
    "Критическое правило: если характеристика перечислена в missingFacts, запрещено утверждать её наличие или отсутствие в любом другом поле, включая objections и infographicSlides.",
    "Ответь строго JSON без markdown и текста вне JSON.",
    "Схема JSON:",
    '{"productName":"...","positioning":"...","marketplaceFit":"...","seoTitle":"...","descriptionLead":"...","descriptionBullets":["..."],"keywords":["..."],"longTailKeywords":["..."],"infographicSlides":[{"role":"Обложка","headline":"...","subheadline":"...","badge":"...","visualDirection":"..."}],"objections":["..."],"missingFacts":["..."],"publicationChecklist":["..."]}',
    "",
    `Маркетплейс: ${body.marketplace}`,
    `Категория: ${limitText(body.category, 500)}`,
    `Товар: ${limitText(body.productDescription, 5000)}`,
    `Подтверждённые преимущества: ${limitText(body.benefits, 5000) || "не указаны"}`,
    `Аудитория: ${limitText(body.audience, 1000) || "не указана"}`,
    `Отзывы, сомнения и вопросы: ${limitText(body.questions, 8000) || "не указаны"}`,
  ].join("\n");
}

function buildAuditReviewPrompt(body: AuditRequest, draft: unknown) {
  return [
    "Ты выпускающий редактор CardFix. Проведи строгий фактчекинг черновика карточки и верни исправленный JSON той же схемы.",
    "Проверяй каждое утверждение по исходным данным. Удали или перепиши всё, что нельзя доказать входным текстом.",
    "Особенно запрещено выдумывать: размеры и объём, сертификаты, безопасность для здоровья, BPA free, СВЧ, духовку, морозилку, температуру, гарантию, материал, страну, срок службы.",
    "Если факт есть в missingFacts, он не может одновременно быть заявлен как истина или ложь в seoTitle, описании, keywords, objections или слайдах.",
    "Не называй складывающийся друг в друга товар складным. Не добавляй слова «оптом», «официальный», «оригинал», если пользователь этого не писал.",
    "Сохрани конкретику и пять слайдов, но замени недоказанные тезисы на подтверждённые выгоды. В visualDirection разрешена только одна фотографическая сцена без таблиц, отзывов, скриншотов, надписей и коллажей.",
    "Ответь только исправленным JSON без markdown.",
    "",
    `Исходная карточка: ${limitText(body.description, 5000)}`,
    `Отзывы и вопросы: ${limitText(body.reviews, 8000) || "не указаны"}`,
    `Цель: ${body.goal?.trim() || "увеличить понятность и конверсию"}`,
    `Черновик: ${JSON.stringify(draft)}`,
  ].join("\n");
}

function buildCreateReviewPrompt(body: CreateRequest, draft: unknown) {
  return [
    "Ты выпускающий редактор CardFix. Проведи строгий фактчекинг черновика и верни исправленный JSON той же схемы.",
    "Проверяй каждое утверждение по исходному брифу. Разрешены только факты из брифа и прямые бытовые выгоды, которые логически следуют из них.",
    "Удали клише и всё, что нельзя доказать. Особенно запрещено выдумывать: размеры и объём, сертификаты, безопасность для здоровья, BPA free, СВЧ, духовку, морозилку, температуру, гарантию, материал, страну, срок службы.",
    "Если факт есть в missingFacts, он не может одновременно быть заявлен как истина или ложь в seoTitle, описании, keywords, objections или слайдах.",
    "Не называй складывающийся друг в друга товар складным. Не добавляй запросы «оптом», «официальный», «оригинал», если этого нет во входных данных.",
    "objections должны честно говорить «нужно уточнить», если ответа нет. visualDirection не должна показывать конкретные размеры, сертификаты или маркировки, которых нет в брифе.",
    "Сохрани сильную продающую подачу и ровно пять слайдов, но строй её на подтверждённых свойствах. В visualDirection разрешена только одна фотографическая сцена без таблиц, отзывов, скриншотов, надписей и коллажей.",
    "Ответь только исправленным JSON без markdown.",
    "",
    `Маркетплейс: ${body.marketplace}`,
    `Категория: ${limitText(body.category, 500)}`,
    `Товар: ${limitText(body.productDescription, 5000)}`,
    `Подтверждённые преимущества: ${limitText(body.benefits, 5000) || "не указаны"}`,
    `Аудитория: ${limitText(body.audience, 1000) || "не указана"}`,
    `Отзывы, сомнения и вопросы: ${limitText(body.questions, 8000) || "не указаны"}`,
    `Черновик: ${JSON.stringify(draft)}`,
  ].join("\n");
}

function getMarketplaceRule(marketplace: string | undefined) {
  if (marketplace === "Wildberries") {
    return "Наименование до 60 символов, коротко отвечает на вопрос «что на фото»; без бренда, оценочных слов, повторов и спецсимволов. Поисковые слова распределяй естественно между наименованием, описанием и характеристиками; не делай перечень SEO-тегов в описании.";
  }
  return "Для Ozon ставь тип товара и ключевой признак в начало, сохраняй естественную читаемость, не повторяй синонимы ради SEO и отделяй продающий текст от характеристик.";
}

async function reviewOrUseDraft(prompt: string, draft: Record<string, unknown>) {
  try {
    return await requestGigaChatJson(prompt);
  } catch {
    return draft;
  }
}

function normalizeScore(value: unknown) {
  const score = Number(value);
  if (!Number.isFinite(score)) return 0;
  return Math.max(0, Math.min(100, Math.round(score)));
}

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeStringArray(value: unknown, maxLength: number) {
  if (Array.isArray(value)) {
    return value.map(normalizeString).filter(Boolean).slice(0, maxLength);
  }
  if (typeof value === "string" && value.trim()) return [value.trim()];
  return [];
}

function normalizeSlides(value: unknown): InfographicSlide[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((slide) => {
      const item = slide as Record<string, unknown>;
      return {
        role: normalizeString(item?.role),
        headline: normalizeString(item?.headline),
        subheadline: normalizeString(item?.subheadline),
        badge: normalizeString(item?.badge),
        visualDirection: normalizeString(item?.visualDirection),
      };
    })
    .filter((slide) => slide.headline && slide.subheadline)
    .slice(0, 5);
}

const riskyClaimRules = [
  { source: /размер|габарит|объ[её]м|высот|ширин|длин|диаметр|глубин|литр|\bмл\b|\bсм\b/i, claim: /размер|габарит|объ[её]м|высот|ширин|длин|диаметр|глубин|литр|\bмл\b|\bсм\b/i },
  { source: /свч|микроволн/i, claim: /свч|микроволн/i },
  { source: /\bbpa\b/i, claim: /\bbpa\b/i },
  { source: /сертифик|декларац/i, claim: /сертифик|декларац/i },
  { source: /безопас|для здоровья/i, claim: /безопас|для здоровья/i },
  { source: /долговеч|срок службы|износ|устойчив.*повреж|длительн.*(?:примен|хран)/i, claim: /долговеч|срок службы|износ|устойчив.*повреж|длительн.*(?:примен|хран)/i },
  { source: /свеж/i, claim: /свеж/i },
  { source: /проверен.*времен/i, claim: /проверен.*времен/i },
  { source: /полуфабрикат/i, claim: /полуфабрикат/i },
  { source: /морозил|заморажив/i, claim: /морозил|заморажив/i },
  { source: /духов|запекан/i, claim: /духов|запекан/i },
  { source: /температур|градус/i, claim: /температур|градус/i },
  { source: /гарант/i, claim: /гарант/i },
  { source: /порч|срок хран/i, claim: /порч|срок хран/i },
  { source: /отзыв|покупател|пользовател/i, claim: /проверен.*(?:покупател|пользовател)|пользовател.*довол|реальн.*отзыв|опыт.*пользовател/i },
  { source: /исследован|испытан|тестирован|доказан/i, claim: /исследован|испытан|тестирован|доказан/i },
  { source: /защит|защищ|влаг|высых|посторонн\w*\s+запах/i, claim: /защит|защищ|влаг|высых|посторонн\w*\s+запах/i },
  { source: /сохран\w*.{0,24}(?:вкус|аромат)|чистот\w*\s+вкус/i, claim: /сохран\w*.{0,24}(?:вкус|аромат)|чистот\w*\s+вкус/i },
];

function getAuditSource(body: AuditRequest) {
  return body.description || "";
}

function getCreateSource(body: CreateRequest) {
  return [body.category, body.productDescription, body.benefits, body.audience]
    .filter(Boolean)
    .join("\n");
}

function applyFactFirewall<T extends AuditResult | CreateResult>(result: T, source: string): T {
  const descriptionLead = sanitizeClaimText(result.descriptionLead, source) || result.productName;
  const descriptionBullets = result.descriptionBullets
    .map((item) => sanitizeClaimText(item, source))
    .filter(Boolean);
  const keywords = result.keywords
    .map((item) => sanitizeClaimText(item, source))
    .filter((item) => item && !/\bоптом\b|\bскладн(?:ой|ая|ые|ую|ого|ых)\b/i.test(item));
  const infographicSlides = sanitizeInfographicSlides(
    result.infographicSlides,
    source,
    result.productName,
    descriptionLead,
    descriptionBullets,
  );

  const common = {
    ...result,
    seoTitle: sanitizeClaimText(result.seoTitle, source) || result.productName,
    descriptionLead,
    descriptionBullets,
    keywords,
    infographicSlides,
  };

  if (result.mode === "audit") {
    return {
      ...common,
      verdict: sanitizeClaimText(result.verdict, source) || "Карточке не хватает подтверждённых данных.",
      problems: result.problems.map((item) => sanitizeClaimText(item, source)).filter(Boolean),
      priorityActions: result.priorityActions.map((item) => sanitizeClaimText(item, source)).filter(Boolean),
    } as T;
  }

  const checkedObjections = result.objections
    .map((item) => sanitizeClaimText(item, source))
    .filter((item) => item && item.length > 12);
  const missingAnswers = result.missingFacts.map((item) => `${item} — нужно уточнить и указать в характеристиках.`);
  const checkedPositioning = sanitizeClaimText(result.positioning, source);
  const positioning = normalizeComparable(checkedPositioning) === normalizeComparable(descriptionLead)
    ? `${result.productName}: ${descriptionBullets[0] || "основные свойства собраны из брифа"}`
    : checkedPositioning || descriptionLead;

  return {
    ...common,
    positioning,
    marketplaceFit: sanitizeClaimText(result.marketplaceFit, source),
    longTailKeywords: result.longTailKeywords
      .map((item) => sanitizeClaimText(item, source))
      .filter((item) => item && !/\bоптом\b|\bскладн(?:ой|ая|ые|ую|ого|ых)\b/i.test(item)),
    objections: (missingAnswers.length ? uniqueStrings(missingAnswers) : uniqueStrings(checkedObjections)).slice(0, 6),
    publicationChecklist: result.publicationChecklist
      .map((item) => sanitizeClaimText(item, source))
      .filter(Boolean),
  } as T;
}

function sanitizeInfographicSlides(
  slides: InfographicSlide[],
  source: string,
  productName: string,
  descriptionLead: string,
  safeBullets: string[],
) {
  const roles = ["Обложка", "Главная выгода", "Деталь", "В использовании", "Финальный кадр"];
  const directions = [
    "Один товар крупным планом в чистой студийной сцене; мягкий направленный свет; свободная верхняя левая треть; без текста и дополнительных предметов, меняющих комплектацию.",
    "Один товар в естественной бытовой сцене использования; дневной свет; действие понятно без схем и надписей; свободная верхняя треть.",
    "Макросъёмка подтверждённой детали товара; малая глубина резкости; физически правдоподобные материалы; без значков, стрелок и текста.",
    "Один правдоподобный сценарий использования товара; человек только если он нужен для масштаба; без коллажей до/после и без надписей.",
    "Премиальный каталожный кадр товара в аккуратном окружении; спокойный фон; чистая зона под текст; без логотипов и выдуманной комплектации.",
  ];

  return roles.map((role, index) => {
    const slide = slides[index];
    return {
      role,
      headline: sanitizeClaimText(slide?.headline || "", source) || productName,
      subheadline:
        sanitizeClaimText(slide?.subheadline || "", source) ||
        safeBullets[index % Math.max(1, safeBullets.length)] ||
        descriptionLead,
      badge: sanitizeClaimText(slide?.badge || "", source) || "По вашему брифу",
      visualDirection: directions[index],
    };
  });
}

function sanitizeClaimText(value: string, source: string) {
  let text = normalizeString(value);
  if (!text) return "";

  if (/складываются друг в друга/i.test(source)) {
    text = text.replace(/складывающ\w*\s+конструкц\w*/gi, "складываются друг в друга");
  }
  text = text
    .replace(/качественн\w*\s+пластик/gi, "пластик")
    .replace(/идеальн\w*/gi, "подходит")
    .replace(/подходитой/gi, "подходящей")
    .replace(/подходито\b/gi, "подходит")
    .replace(/сохран(?:ить|яют|яет)\s+свежесть\s+продуктов\s+надолго/gi, "хранить продукты под плотной крышкой")
    .replace(/\s+надолго\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  const safeSentences = sentences.filter((sentence) => !hasUnsupportedClaim(sentence, source));
  return safeSentences.join(" ").trim();
}

function extractConfirmedFacts(source: string) {
  return uniqueStrings(
    source
      .split(/[\n;]+|(?<=[.!?])\s+/)
      .map((item) => normalizeString(item).replace(/[.!?]+$/, ""))
      .filter((item) => item.length >= 8 && item.length <= 220),
  ).slice(0, 8);
}

function normalizeComparable(value: string) {
  return value.toLowerCase().replace(/[^a-zа-яё0-9]+/gi, " ").trim();
}

function hasUnsupportedClaim(text: string, source: string) {
  const asksToClarify = /уточн|не указан|неизвест|нет данных|добавить|проверить|указать|вопрос/i.test(text);
  return riskyClaimRules.some((rule) => !rule.source.test(source) && rule.claim.test(text) && !asksToClarify);
}

function uniqueStrings(items: string[]) {
  return Array.from(new Set(items.map((item) => item.trim()).filter(Boolean)));
}

function limitText(value: string | undefined, maxLength: number) {
  return (value || "").trim().slice(0, maxLength);
}

function isValidUrl(value: string) {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}
