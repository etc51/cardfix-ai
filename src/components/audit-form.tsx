"use client";

import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Marketplace = "Ozon" | "Wildberries";
type AuditMode = "audit" | "create";

type InfographicSlide = {
  badge: string;
  headline: string;
  role: string;
  subheadline: string;
  visualDirection: string;
};

type AuditResult = {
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

type CreateResult = {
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

type AuditMeta = { generatedAt: string; model: string; provider: string };
type AuditResponse = { meta: AuditMeta; result: AuditResult | CreateResult };

declare global {
  interface Window {
    ym?: (counterId: string, action: "reachGoal", goalName: string) => void;
  }
}

const initialAuditForm = {
  productUrl: "",
  marketplace: "Ozon" as Marketplace,
  description: "",
  reviews: "",
  goal: "",
};

const initialCreateForm = {
  marketplace: "Ozon" as Marketplace,
  category: "",
  productDescription: "",
  benefits: "",
  audience: "",
  questions: "",
};

const auditExample = {
  ...initialAuditForm,
  description:
    "Набор кухонных контейнеров для хранения продуктов, 10 штук. Пластик без запаха, прозрачные стенки, герметичные крышки. Подходят для круп, макарон и готовой еды. Можно мыть в посудомоечной машине.",
  reviews:
    "Покупатели хвалят плотные крышки, но пишут, что непонятны размеры контейнеров и можно ли использовать их в микроволновке.",
  goal: "Повысить конверсию и закрыть вопросы до покупки",
};

const createExample = {
  ...initialCreateForm,
  marketplace: "Wildberries" as Marketplace,
  category: "Товары для дома / хранение продуктов",
  productDescription:
    "Набор из 10 прозрачных контейнеров с герметичными крышками для круп и готовой еды.",
  benefits:
    "Пластик без запаха, крышки не протекают, контейнеры складываются друг в друга, можно мыть в посудомоечной машине.",
  audience: "Семьи, владельцы небольших кухонь, люди, которые готовят еду заранее",
  questions: "Какие размеры? Можно ли ставить в микроволновку? Есть ли маркировка BPA free?",
};

export function AuditForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode: AuditMode = searchParams.get("mode") === "audit" ? "audit" : "create";
  const [auditForm, setAuditForm] = useState(initialAuditForm);
  const [createForm, setCreateForm] = useState(initialCreateForm);
  const [productImage, setProductImage] = useState("");
  const [imageName, setImageName] = useState("");
  const [result, setResult] = useState<AuditResult | CreateResult | null>(null);
  const [resultMeta, setResultMeta] = useState<AuditMeta | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedLabel, setCopiedLabel] = useState("");

  const resultText = useMemo(() => (result ? formatResult(result) : ""), [result]);

  function switchMode(nextMode: AuditMode) {
    setResult(null);
    setResultMeta(null);
    setError("");
    setCopiedLabel("");
    router.replace(`/?mode=${nextMode}#tool`, { scroll: false });
    reachYandexGoal(nextMode === "audit" ? "mode_audit_selected" : "mode_create_selected");
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Выберите изображение товара в формате JPG, PNG или WebP.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Фото больше 8 МБ. Уменьшите файл и попробуйте ещё раз.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setProductImage(typeof reader.result === "string" ? reader.result : "");
      setImageName(file.name);
      setError("");
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    reachYandexGoal("audit_submit");
    setIsLoading(true);
    setResult(null);
    setError("");
    setCopiedLabel("");

    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "audit" ? { mode, ...auditForm } : { mode, ...createForm }),
      });
      const data = (await response.json()) as AuditResponse & { error?: string };
      if (!response.ok) throw new Error(data.error || "Не удалось получить результат");
      setResult(data.result);
      setResultMeta(data.meta);
      reachYandexGoal("audit_result");
      window.setTimeout(() => {
        document.getElementById("cardfix-result")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    } catch (requestError) {
      setResult(null);
      setResultMeta(null);
      setError(requestError instanceof Error ? requestError.message : "Не удалось получить результат. Попробуйте ещё раз.");
    } finally {
      setIsLoading(false);
    }
  }

  async function copyText(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLabel(label);
      window.setTimeout(() => setCopiedLabel(""), 1800);
    } catch {
      setError("Не удалось скопировать автоматически. Выделите текст вручную.");
    }
  }

  return (
    <div className="studio-workbench">
      <div className="task-switch" aria-label="Выбор задачи">
        <ModeButton isActive={mode === "create"} title="Создать комплект" subtitle="SEO, текст и 5 макетов" onClick={() => switchMode("create")} />
        <ModeButton isActive={mode === "audit"} title="Переделать карточку" subtitle="Найти слабое и заменить готовым" onClick={() => switchMode("audit")} />
      </div>

      <div className="studio-grid">
        <form onSubmit={handleSubmit} className="editor-panel">
          <div className="panel-heading">
            <div><p className="eyebrow">Бриф</p><h2>{mode === "audit" ? "Покажите текущую карточку" : "Расскажите о товаре"}</h2></div>
            <button type="button" className="example-button" onClick={() => {
              if (mode === "audit") setAuditForm(auditExample);
              else setCreateForm(createExample);
              setError("");
            }}>Вставить пример</button>
          </div>

          <MarketplaceField value={mode === "audit" ? auditForm.marketplace : createForm.marketplace} onChange={(marketplace) => {
            if (mode === "audit") setAuditForm({ ...auditForm, marketplace });
            else setCreateForm({ ...createForm, marketplace });
          }} />

          {mode === "audit"
            ? <AuditFields form={auditForm} setForm={setAuditForm} />
            : <CreateFields form={createForm} setForm={setCreateForm} />}

          <PhotoField productImage={productImage} imageName={imageName} onChange={handleImageChange} onRemove={() => {
            setProductImage("");
            setImageName("");
          }} />

          {error ? <div className="form-error" role="alert"><span aria-hidden="true">!</span><p>{error}</p></div> : null}

          <button type="submit" disabled={isLoading} className="primary-action">
            <span>{isLoading ? "Собираем комплект…" : mode === "audit" ? "Переделать карточку" : "Создать готовую карточку"}</span>
            <span aria-hidden="true">↗</span>
          </button>
          <p className="submit-note">Фото остаётся в вашем браузере · тексты создаёт GigaChat</p>
        </form>

        <section id="cardfix-result" className="result-panel" aria-live="polite">
          <div className="panel-heading result-heading">
            <div><p className="eyebrow">{resultMeta ? `${resultMeta.provider} · ${resultMeta.model}` : "Выдача"}</p><h2>{result ? "Готовый комплект" : "Не советы. Материалы."}</h2></div>
            {result ? <button type="button" className="copy-all-button" onClick={() => copyText(resultText, "all")}>{copiedLabel === "all" ? "Скопировано" : "Копировать тексты"}</button> : null}
          </div>

          {isLoading ? <LoadingState mode={mode} /> : result ? (
            <>
              <AiReceipt meta={resultMeta} />
              {result.mode === "audit"
                ? <AuditResultView result={result} copiedLabel={copiedLabel} onCopy={copyText} productImage={productImage} />
                : <CreateResultView result={result} copiedLabel={copiedLabel} onCopy={copyText} productImage={productImage} />}
            </>
          ) : <EmptyResult />}
        </section>
      </div>
    </div>
  );
}

function ModeButton({ isActive, title, subtitle, onClick }: { isActive: boolean; title: string; subtitle: string; onClick: () => void }) {
  return <button type="button" onClick={onClick} aria-pressed={isActive} className="task-button"><span className="task-radio" aria-hidden="true" /><span><strong>{title}</strong><small>{subtitle}</small></span></button>;
}

function AuditFields({ form, setForm }: { form: typeof initialAuditForm; setForm: (form: typeof initialAuditForm) => void }) {
  return <div className="form-stack">
    <label className="field-label"><span>Текущий заголовок, описание и характеристики <b>*</b></span><small>Чем больше фактов, тем меньше общих фраз</small><textarea required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={8} placeholder="Вставьте всё, что сейчас есть в карточке…" /></label>
    <label className="field-label"><span>Ссылка на карточку</span><input type="url" value={form.productUrl} onChange={(event) => setForm({ ...form, productUrl: event.target.value })} placeholder="https://www.ozon.ru/product/…" /></label>
    <details className="extra-fields"><summary>Добавить отзывы и цель</summary><div className="form-stack">
      <label className="field-label"><span>Отзывы и вопросы покупателей</span><textarea value={form.reviews} onChange={(event) => setForm({ ...form, reviews: event.target.value })} rows={4} placeholder="Что хвалят, о чём спрашивают, почему возвращают" /></label>
      <label className="field-label"><span>Что нужно улучшить</span><input value={form.goal} onChange={(event) => setForm({ ...form, goal: event.target.value })} placeholder="Например: повысить конверсию" /></label>
    </div></details>
  </div>;
}

function CreateFields({ form, setForm }: { form: typeof initialCreateForm; setForm: (form: typeof initialCreateForm) => void }) {
  return <div className="form-stack">
    <label className="field-label"><span>Категория <b>*</b></span><input required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} placeholder="Например: хранение продуктов" /></label>
    <label className="field-label"><span>Товар и характеристики <b>*</b></span><small>Название, материал, размер, комплектация, назначение — только подтверждённые факты</small><textarea required value={form.productDescription} onChange={(event) => setForm({ ...form, productDescription: event.target.value })} rows={7} placeholder="Что это за товар? Что входит в комплект? Какие точные характеристики известны?" /></label>
    <label className="field-label"><span>Почему его покупают</span><textarea value={form.benefits} onChange={(event) => setForm({ ...form, benefits: event.target.value })} rows={4} placeholder="Конкретные преимущества и результат для покупателя" /></label>
    <details className="extra-fields"><summary>Добавить аудиторию, отзывы и сомнения</summary><div className="form-stack">
      <label className="field-label"><span>Для кого товар</span><input value={form.audience} onChange={(event) => setForm({ ...form, audience: event.target.value })} placeholder="Кто покупает и в какой ситуации" /></label>
      <label className="field-label"><span>Отзывы, вопросы, возражения</span><textarea value={form.questions} onChange={(event) => setForm({ ...form, questions: event.target.value })} rows={4} placeholder="Что покупателю непонятно или страшно" /></label>
    </div></details>
  </div>;
}

function PhotoField({ productImage, imageName, onChange, onRemove }: { productImage: string; imageName: string; onChange: (event: ChangeEvent<HTMLInputElement>) => void; onRemove: () => void }) {
  return <div className="photo-field">
    <div><strong>Фото товара для макетов</strong><small>Необязательно. Не загружается на сервер.</small></div>
    {productImage ? <div className="photo-ready"><img src={productImage} alt="Загруженный товар" /><span>{imageName}</span><button type="button" onClick={onRemove}>Убрать</button></div> : <label className="photo-drop"><input type="file" accept="image/png,image/jpeg,image/webp" onChange={onChange} /><span>＋</span><b>Выбрать фото</b><small>JPG, PNG или WebP · до 8 МБ</small></label>}
  </div>;
}

function MarketplaceField({ value, onChange }: { value: Marketplace; onChange: (marketplace: Marketplace) => void }) {
  return <fieldset className="marketplace-field"><legend>Площадка</legend><div>{(["Ozon", "Wildberries"] as Marketplace[]).map((marketplace) => <button key={marketplace} type="button" aria-pressed={value === marketplace} className={value === marketplace ? "active" : ""} onClick={() => onChange(marketplace)}><span className={marketplace === "Ozon" ? "market-dot ozon" : "market-dot wb"} />{marketplace}</button>)}</div></fieldset>;
}

function EmptyResult() {
  const samples = [
    { n: "01", title: "SEO", text: "Название и поисковые фразы" },
    { n: "02", title: "Текст", text: "Готовое описание с выгодами" },
    { n: "03—07", title: "Слайды", text: "Пять макетов с PNG-экспортом" },
  ];
  return <div className="empty-result-v2">
    <p className="result-kicker"><span /> НА ВЫХОДЕ</p>
    <h3>Карточка, которую можно собирать и публиковать</h3>
    <p>Не оценка ради оценки. Получите отдельные материалы для поиска, покупателя и дизайна.</p>
    <div className="deliverable-stack">{samples.map((sample, index) => <article key={sample.n} className={`deliverable-card card-${index + 1}`}><span>{sample.n}</span><div><strong>{sample.title}</strong><small>{sample.text}</small></div></article>)}</div>
    <div className="quality-promise"><b>Без выдуманных характеристик</b><span>Неизвестные данные попадут в отдельный список перед публикацией.</span></div>
  </div>;
}

function LoadingState({ mode }: { mode: AuditMode }) {
  return <div className="loading-state" role="status"><div className="loader-word">CF<span>AI</span></div><p className="ai-live-label"><i /> GigaChat собирает комплект</p><h3>{mode === "audit" ? "Переписываем слабые места" : "Строим карточку вокруг товара"}</h3><ol className="ai-steps"><li className="done"><span>✓</span>Факты отделены от догадок</li><li className="active"><span>AI</span>SEO и продающий текст</li><li><span>→</span>Пять слайдов инфографики</li></ol></div>;
}

function AiReceipt({ meta }: { meta: AuditMeta | null }) {
  if (!meta) return null;
  return <div className="ai-receipt"><span className="ai-receipt-mark">AI</span><div><strong>{meta.model} · генерация по вашему брифу</strong><p>{new Date(meta.generatedAt).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })} · тексты и структура созданы заново</p></div></div>;
}

function AuditResultView({ result, copiedLabel, onCopy, productImage }: { result: AuditResult; copiedLabel: string; onCopy: CopyHandler; productImage: string }) {
  return <div className="result-content package-result">
    <PackageLead eyebrow={`Оценка исходника ${result.score}/100`} title={result.productName} text={result.verdict} />
    <ReadyCopy result={result} copiedLabel={copiedLabel} onCopy={onCopy} />
    <KeywordSection keywords={result.keywords} />
    <InfographicGallery slides={result.infographicSlides} productName={result.productName} productImage={productImage} />
    <NumberedSection title="Что было слабым" items={result.problems} tone="danger" />
    <NumberedSection title="Что исправить сначала" items={result.priorityActions} tone="priority" />
    <MissingFacts items={result.missingFacts} />
  </div>;
}

function CreateResultView({ result, copiedLabel, onCopy, productImage }: { result: CreateResult; copiedLabel: string; onCopy: CopyHandler; productImage: string }) {
  return <div className="result-content package-result">
    <PackageLead eyebrow="Позиционирование" title={result.productName} text={result.positioning} note={result.marketplaceFit} />
    <ReadyCopy result={result} copiedLabel={copiedLabel} onCopy={onCopy} />
    <KeywordSection keywords={result.keywords} longTail={result.longTailKeywords} />
    <InfographicGallery slides={result.infographicSlides} productName={result.productName} productImage={productImage} />
    <NumberedSection title="Ответы на сомнения" items={result.objections} />
    <MissingFacts items={result.missingFacts} />
    <Checklist items={result.publicationChecklist} />
  </div>;
}

type CopyHandler = (text: string, label: string) => void;

function PackageLead({ eyebrow, title, text, note }: { eyebrow: string; title: string; text: string; note?: string }) {
  return <section className="package-lead"><p>{eyebrow}</p><h3>{title}</h3><strong>{text}</strong>{note ? <span>{note}</span> : null}</section>;
}

function ReadyCopy({ result, copiedLabel, onCopy }: { result: AuditResult | CreateResult; copiedLabel: string; onCopy: CopyHandler }) {
  const description = [result.descriptionLead, ...result.descriptionBullets.map((item) => `• ${item}`)].join("\n");
  return <section className="ready-copy-section">
    <div className="section-cap"><span>ГОТОВО К ВСТАВКЕ</span><h3>SEO и описание</h3></div>
    <article className="copy-sheet accent-sheet"><div><span>SEO-заголовок</span><small>{result.seoTitle.length} знаков</small></div><p>{result.seoTitle}</p><button type="button" onClick={() => onCopy(result.seoTitle, "seo")}>{copiedLabel === "seo" ? "Скопировано" : "Копировать"}</button></article>
    <article className="copy-sheet"><div><span>Описание для покупателя</span><small>без набивки ключами</small></div><p>{result.descriptionLead}</p><ul>{result.descriptionBullets.map((item) => <li key={item}>{item}</li>)}</ul><button type="button" onClick={() => onCopy(description, "description")}>{copiedLabel === "description" ? "Скопировано" : "Копировать"}</button></article>
  </section>;
}

function KeywordSection({ keywords, longTail = [] }: { keywords: string[]; longTail?: string[] }) {
  return <section className="keyword-section"><div className="section-cap"><span>ПОИСК</span><h3>SEO-карта</h3></div><div className="keyword-group"><b>Базовые фразы</b><div className="tag-list">{keywords.map((item) => <span key={item}>{item}</span>)}</div></div>{longTail.length ? <div className="keyword-group"><b>Точные длинные запросы</b><ul>{longTail.map((item) => <li key={item}>{item}</li>)}</ul></div> : null}</section>;
}

function InfographicGallery({ slides, productName, productImage }: { slides: InfographicSlide[]; productName: string; productImage: string }) {
  return <section className="infographic-section"><div className="section-cap section-cap-row"><div><span>ИНФОГРАФИКА</span><h3>Лента из {slides.length || 5} слайдов</h3></div><small>900 × 1200 PNG</small></div>{slides.length ? <div className="slide-deck">{slides.map((slide, index) => <figure className={`market-slide slide-theme-${index + 1}`} key={`${slide.headline}-${index}`}><div className="slide-role">{String(index + 1).padStart(2, "0")} · {slide.role}</div><div className="slide-badge">{slide.badge}</div><div className="slide-copy"><strong>{slide.headline}</strong><p>{slide.subheadline}</p></div><ProductVisual productImage={productImage} productName={productName} /><div className="slide-art-direction"><b>Макет</b><span>{slide.visualDirection}</span></div><figcaption><button type="button" onClick={() => downloadSlidePng(slide, index, productName, productImage)}>Скачать PNG ↧</button></figcaption></figure>)}</div> : <p className="empty-section-note">Модель не вернула слайды. Запустите генерацию ещё раз.</p>}</section>;
}

function ProductVisual({ productImage, productName }: { productImage: string; productName: string }) {
  return <div className="slide-product">{productImage ? <img src={productImage} alt={productName} /> : <div className="slide-product-placeholder"><span>{getInitials(productName)}</span><small>добавьте фото</small></div>}</div>;
}

function NumberedSection({ title, items, tone = "default" }: { title: string; items: string[]; tone?: "default" | "danger" | "priority" }) {
  if (!items.length) return null;
  return <section className={`numbered-section tone-${tone}`}><div className="section-cap"><span>РАЗБОР</span><h3>{title}</h3></div><ol>{items.map((item, index) => <li key={`${item}-${index}`}><span>{String(index + 1).padStart(2, "0")}</span><p>{item}</p></li>)}</ol></section>;
}

function MissingFacts({ items }: { items: string[] }) {
  if (!items.length) return null;
  return <section className="missing-facts"><div><span>!</span><h3>Уточнить перед публикацией</h3></div><p>Эти факты модель не стала выдумывать:</p><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></section>;
}

function Checklist({ items }: { items: string[] }) {
  if (!items.length) return null;
  return <section className="publish-checklist"><div className="section-cap"><span>ФИНИШ</span><h3>Перед публикацией</h3></div><ul>{items.map((item) => <li key={item}><span>□</span>{item}</li>)}</ul></section>;
}

async function downloadSlidePng(slide: InfographicSlide, index: number, productName: string, productImage: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1200;
  const context = canvas.getContext("2d");
  if (!context) return;

  const palettes = [
    { background: "#F4F0FF", ink: "#17142B", accent: "#7057FF", shape: "#FFBF47" },
    { background: "#DDF7EE", ink: "#10261F", accent: "#007A5A", shape: "#FF6B4A" },
    { background: "#FFF0DA", ink: "#2D1A0A", accent: "#E74F2E", shape: "#315BFF" },
    { background: "#E8F1FF", ink: "#101A32", accent: "#2855D9", shape: "#D8FF57" },
    { background: "#FFE8F1", ink: "#301322", accent: "#C92D6B", shape: "#7A5CFF" },
  ];
  const palette = palettes[index % palettes.length];
  context.fillStyle = palette.background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = palette.shape;
  context.beginPath();
  context.arc(735, 590, 245, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = palette.accent;
  context.fillRect(0, 0, 900, 18);

  context.fillStyle = palette.ink;
  context.font = "700 24px Arial";
  context.fillText(`${String(index + 1).padStart(2, "0")} · ${slide.role.toUpperCase()}`, 64, 82);

  context.fillStyle = palette.accent;
  roundRect(context, 64, 112, Math.max(160, slide.badge.length * 18 + 48), 54, 27);
  context.fill();
  context.fillStyle = "#FFFFFF";
  context.font = "700 22px Arial";
  context.fillText(slide.badge.toUpperCase(), 88, 148);

  if (productImage) {
    try {
      const image = await loadImage(productImage);
      const scale = Math.min(470 / image.width, 500 / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      context.save();
      context.shadowColor = "rgba(20,20,40,.24)";
      context.shadowBlur = 36;
      context.drawImage(image, 900 - width - 56, 360, width, height);
      context.restore();
    } catch {
      drawProductPlaceholder(context, productName, palette.ink, palette.background);
    }
  } else {
    drawProductPlaceholder(context, productName, palette.ink, palette.background);
  }

  context.fillStyle = palette.ink;
  context.font = "800 68px Arial";
  const headlineBottom = wrapCanvasText(context, slide.headline, 64, 265, 610, 76, 3);
  context.font = "500 32px Arial";
  wrapCanvasText(context, slide.subheadline, 64, headlineBottom + 34, 540, 43, 3);

  context.fillStyle = "rgba(255,255,255,.82)";
  roundRect(context, 52, 965, 796, 166, 24);
  context.fill();
  context.fillStyle = palette.ink;
  context.font = "700 20px Arial";
  context.fillText("CARD FIX · ГОТОВЫЙ МАКЕТ", 82, 1011);
  context.font = "500 22px Arial";
  wrapCanvasText(context, slide.visualDirection, 82, 1055, 730, 31, 3);

  const link = document.createElement("a");
  link.download = `cardfix-slide-${index + 1}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
  reachYandexGoal("slide_png_download");
}

function drawProductPlaceholder(context: CanvasRenderingContext2D, productName: string, ink: string, background: string) {
  context.save();
  context.translate(610, 440);
  context.rotate(-0.08);
  context.fillStyle = "rgba(255,255,255,.9)";
  context.shadowColor = "rgba(20,20,40,.2)";
  context.shadowBlur = 30;
  roundRect(context, 0, 0, 238, 370, 36);
  context.fill();
  context.shadowBlur = 0;
  context.strokeStyle = ink;
  context.lineWidth = 6;
  context.stroke();
  context.fillStyle = background;
  roundRect(context, 29, 30, 180, 208, 28);
  context.fill();
  context.fillStyle = ink;
  context.font = "800 64px Arial";
  context.textAlign = "center";
  context.fillText(getInitials(productName), 119, 158);
  context.font = "700 18px Arial";
  wrapCanvasText(context, productName, 30, 285, 178, 25, 3, "center");
  context.restore();
}

function roundRect(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function wrapCanvasText(context: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines: number, align: CanvasTextAlign = "left") {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (context.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines - 1) break;
    } else {
      line = next;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  context.textAlign = align;
  const drawX = align === "center" ? x + maxWidth / 2 : x;
  lines.forEach((item, index) => context.fillText(item, drawX, y + index * lineHeight));
  context.textAlign = "left";
  return y + Math.max(0, lines.length - 1) * lineHeight;
}

function loadImage(source: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });
}

function getInitials(value: string) {
  return value.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]?.toUpperCase()).join("") || "CF";
}

function formatResult(result: AuditResult | CreateResult) {
  const common = [
    `ТОВАР\n${result.productName}`,
    `\nSEO-ЗАГОЛОВОК\n${result.seoTitle}`,
    `\nОПИСАНИЕ\n${result.descriptionLead}\n${formatList(result.descriptionBullets)}`,
    `\nКЛЮЧЕВЫЕ ФРАЗЫ\n${formatList(result.keywords)}`,
    `\nИНФОГРАФИКА\n${result.infographicSlides.map((slide, index) => `${index + 1}. ${slide.role}: ${slide.headline} — ${slide.subheadline}\nМакет: ${slide.visualDirection}`).join("\n")}`,
    `\nУТОЧНИТЬ\n${formatList(result.missingFacts)}`,
  ];
  if (result.mode === "audit") return [...common, `\nПРОБЛЕМЫ\n${formatList(result.problems)}`, `\nПРИОРИТЕТЫ\n${formatList(result.priorityActions)}`].join("\n");
  return [`ПОЗИЦИОНИРОВАНИЕ\n${result.positioning}`, ...common, `\nДЛИННЫЕ ЗАПРОСЫ\n${formatList(result.longTailKeywords)}`, `\nВОЗРАЖЕНИЯ\n${formatList(result.objections)}`, `\nПЕРЕД ПУБЛИКАЦИЕЙ\n${formatList(result.publicationChecklist)}`].join("\n");
}

function formatList(items: string[]) { return items.map((item, index) => `${index + 1}. ${item}`).join("\n"); }

function reachYandexGoal(goalName: string) {
  const counterId = process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID;
  if (!counterId || typeof window === "undefined" || typeof window.ym !== "function") return;
  try { window.ym(counterId, "reachGoal", goalName); } catch { /* Analytics must not block the main flow. */ }
}
