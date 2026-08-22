"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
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

type CreateResult = {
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

type AuditMeta = { generatedAt: string; model: string; provider: string };
type AuditResponse = { meta: AuditMeta; result: AuditResult | CreateResult };
type StoredProject = {
  auditForm: typeof initialAuditForm;
  createForm: typeof initialCreateForm;
  mode: AuditMode;
  result: AuditResult | CreateResult | null;
  resultMeta: AuditMeta | null;
  savedAt: string;
  version: 1;
};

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

const projectStorageKey = "cardfix-project-v1";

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
  const [hasRestored, setHasRestored] = useState(false);
  const [savedAt, setSavedAt] = useState("");
  const [exportSlides, setExportSlides] = useState<(string | null)[]>([]);

  const resultText = useMemo(() => (result ? formatResult(result) : ""), [result]);

  useEffect(() => {
    const restoreTimer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(projectStorageKey);
        if (raw) {
          const saved = JSON.parse(raw) as StoredProject;
          if (saved.version === 1) {
            setAuditForm(saved.auditForm || initialAuditForm);
            setCreateForm(saved.createForm || initialCreateForm);
            setResult(saved.result ? { ...saved.result, confirmedFacts: saved.result.confirmedFacts || [] } : null);
            setResultMeta(saved.resultMeta || null);
            setSavedAt(saved.savedAt || "");
            if (saved.mode !== mode) router.replace(`/?mode=${saved.mode}#tool`, { scroll: false });
          }
        }
      } catch {
        window.localStorage.removeItem(projectStorageKey);
      } finally {
        setHasRestored(true);
      }
    }, 0);
    return () => window.clearTimeout(restoreTimer);
  }, [mode, router]);

  useEffect(() => {
    if (!hasRestored) return;
    const nextSavedAt = new Date().toISOString();
    const project: StoredProject = {
      auditForm,
      createForm,
      mode,
      result,
      resultMeta,
      savedAt: nextSavedAt,
      version: 1,
    };
    window.localStorage.setItem(projectStorageKey, JSON.stringify(project));
    const savedTimer = window.setTimeout(() => setSavedAt(nextSavedAt), 0);
    return () => window.clearTimeout(savedTimer);
  }, [auditForm, createForm, hasRestored, mode, result, resultMeta]);

  function switchMode(nextMode: AuditMode) {
    setResult(null);
    setResultMeta(null);
    setError("");
    setCopiedLabel("");
    setExportSlides([]);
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
    setExportSlides([]);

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

  function resetProject() {
    if (!window.confirm("Начать новый проект? Текущий бриф и результат будут удалены из этого браузера.")) return;
    setAuditForm(initialAuditForm);
    setCreateForm(initialCreateForm);
    setProductImage("");
    setImageName("");
    setResult(null);
    setResultMeta(null);
    setExportSlides([]);
    setError("");
    window.localStorage.removeItem(projectStorageKey);
  }

  async function exportProject() {
    if (!result) return;
    const images = await Promise.all(exportSlides.map((url) => url ? blobUrlToDataUrl(url) : Promise.resolve("")));
    const documentHtml = buildProjectHtml(result, resultMeta, images);
    downloadBlob(
      new Blob([documentHtml], { type: "text/html;charset=utf-8" }),
      `cardfix-${safeFileName(result.productName)}.html`,
    );
    reachYandexGoal("project_export");
  }

  return (
    <div className="studio-workbench">
      <div className="task-switch" aria-label="Выбор задачи">
        <ModeButton isActive={mode === "create"} title="Создать комплект" subtitle="SEO, текст и 5 фотослайдов" onClick={() => switchMode("create")} />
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
            {result ? <div className="result-actions"><button type="button" className="copy-all-button" onClick={() => copyText(resultText, "all")}>{copiedLabel === "all" ? "Скопировано" : "Копировать тексты"}</button><button type="button" className="export-project-button" onClick={exportProject}>Скачать комплект</button></div> : null}
          </div>

          <div className="project-state"><span>{savedAt ? `Сохранено в браузере · ${new Date(savedAt).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}` : "Проект сохранится автоматически"}</span>{result || auditForm.description || createForm.productDescription ? <button type="button" onClick={resetProject}>Новый проект</button> : null}</div>

          {isLoading ? <LoadingState mode={mode} /> : result ? (
            <>
              <AiReceipt meta={resultMeta} />
              {result.mode === "audit"
                ? <AuditResultView result={result} copiedLabel={copiedLabel} onCopy={copyText} productImage={productImage} onSlidesChange={setExportSlides} />
                : <CreateResultView result={result} copiedLabel={copiedLabel} onCopy={copyText} productImage={productImage} onSlidesChange={setExportSlides} />}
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
    <div><strong>Фото настоящего товара</strong><small>Наложим на AI-сцену без отправки файла на сервер. Лучше всего работает PNG без фона.</small></div>
    {productImage ? <div className="photo-ready"><img src={productImage} alt="Загруженный товар" /><span>{imageName}</span><button type="button" onClick={onRemove}>Убрать</button></div> : <label className="photo-drop"><input type="file" accept="image/png,image/jpeg,image/webp" onChange={onChange} /><span>＋</span><b>Выбрать фото</b><small>PNG без фона, JPG или WebP · до 8 МБ</small></label>}
  </div>;
}

function MarketplaceField({ value, onChange }: { value: Marketplace; onChange: (marketplace: Marketplace) => void }) {
  return <fieldset className="marketplace-field"><legend>Площадка</legend><div>{(["Ozon", "Wildberries"] as Marketplace[]).map((marketplace) => <button key={marketplace} type="button" aria-pressed={value === marketplace} className={value === marketplace ? "active" : ""} onClick={() => onChange(marketplace)}><span className={marketplace === "Ozon" ? "market-dot ozon" : "market-dot wb"} />{marketplace}</button>)}</div></fieldset>;
}

function EmptyResult() {
  const samples = [
    { n: "01", title: "SEO", text: "Название и поисковые фразы" },
    { n: "02", title: "Текст", text: "Готовое описание с выгодами" },
    { n: "03—07", title: "AI-фото", text: "Пять фотореалистичных PNG-слайдов" },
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
  return <div className="loading-state" role="status"><div className="loader-word">CF<span>AI</span></div><p className="ai-live-label"><i /> GigaChat собирает комплект</p><h3>{mode === "audit" ? "Переписываем слабые места" : "Строим карточку вокруг товара"}</h3><ol className="ai-steps"><li className="done"><span>✓</span>Факты отделены от догадок</li><li className="active"><span>AI</span>SEO и продающий текст</li><li><span>→</span>Фотореалистичная AI-съёмка</li></ol></div>;
}

function AiReceipt({ meta }: { meta: AuditMeta | null }) {
  if (!meta) return null;
  return <div className="ai-receipt"><span className="ai-receipt-mark">AI</span><div><strong>{meta.model} · генерация по вашему брифу</strong><p>{new Date(meta.generatedAt).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })} · тексты и структура созданы заново</p></div></div>;
}

function AuditResultView({ result, copiedLabel, onCopy, productImage, onSlidesChange }: { result: AuditResult; copiedLabel: string; onCopy: CopyHandler; productImage: string; onSlidesChange: (slides: (string | null)[]) => void }) {
  return <div className="result-content package-result">
    <PackageLead eyebrow={`Оценка исходника ${result.score}/100`} title={result.productName} text={result.verdict} />
    <ConfirmedFacts items={result.confirmedFacts || []} />
    <ReadyCopy result={result} copiedLabel={copiedLabel} onCopy={onCopy} />
    <KeywordSection keywords={result.keywords} />
    <InfographicGallery slides={result.infographicSlides} productName={result.productName} productImage={productImage} onSlidesChange={onSlidesChange} />
    <NumberedSection title="Что было слабым" items={result.problems} tone="danger" />
    <NumberedSection title="Что исправить сначала" items={result.priorityActions} tone="priority" />
    <MissingFacts items={result.missingFacts} />
  </div>;
}

function CreateResultView({ result, copiedLabel, onCopy, productImage, onSlidesChange }: { result: CreateResult; copiedLabel: string; onCopy: CopyHandler; productImage: string; onSlidesChange: (slides: (string | null)[]) => void }) {
  return <div className="result-content package-result">
    <PackageLead eyebrow="Позиционирование" title={result.productName} text={result.positioning} note={result.marketplaceFit} />
    <ConfirmedFacts items={result.confirmedFacts || []} />
    <ReadyCopy result={result} copiedLabel={copiedLabel} onCopy={onCopy} />
    <KeywordSection keywords={result.keywords} longTail={result.longTailKeywords} />
    <InfographicGallery slides={result.infographicSlides} productName={result.productName} productImage={productImage} onSlidesChange={onSlidesChange} />
    <NumberedSection title="Ответы на сомнения" items={result.objections} />
    <MissingFacts items={result.missingFacts} />
    <Checklist items={result.publicationChecklist} />
  </div>;
}

type CopyHandler = (text: string, label: string) => void;

function PackageLead({ eyebrow, title, text, note }: { eyebrow: string; title: string; text: string; note?: string }) {
  return <section className="package-lead"><p>{eyebrow}</p><h3>{title}</h3><strong>{text}</strong>{note ? <span>{note}</span> : null}</section>;
}

function ConfirmedFacts({ items }: { items: string[] }) {
  if (!items.length) return null;
  return <section className="confirmed-facts"><div><span>✓</span><h3>Основание результата</h3></div><p>Эти данные взяты из вашего брифа. Остальные характеристики не должны появляться в публикации без проверки.</p><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></section>;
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

function InfographicGallery({ slides, productName, productImage, onSlidesChange }: { slides: InfographicSlide[]; productName: string; productImage: string; onSlidesChange: (slides: (string | null)[]) => void }) {
  const [renderVersion, setRenderVersion] = useState(0);
  const [renderedSlides, setRenderedSlides] = useState<(string | null)[]>([]);
  const [renderStatuses, setRenderStatuses] = useState<Array<"idle" | "generating" | "ready" | "error">>([]);
  const imageUrls = useRef(new Set<string>());
  useEffect(() => onSlidesChange(renderedSlides), [onSlidesChange, renderedSlides]);
  useEffect(() => {
    const controller = new AbortController();
    imageUrls.current.forEach((url) => URL.revokeObjectURL(url));
    imageUrls.current.clear();

    let cursor = 0;
    async function worker() {
      while (cursor < slides.length && !controller.signal.aborted) {
        const index = cursor++;
        setRenderStatuses((current) => replaceAt(current, index, "generating"));
        try {
          const url = await fetchRenderedSlide(slides[index], index, productName, Boolean(productImage), controller.signal);
          if (controller.signal.aborted) {
            URL.revokeObjectURL(url);
            return;
          }
          imageUrls.current.add(url);
          setRenderedSlides((current) => replaceAt(current, index, url));
          setRenderStatuses((current) => replaceAt(current, index, "ready"));
        } catch {
          if (!controller.signal.aborted) setRenderStatuses((current) => replaceAt(current, index, "error"));
        }
      }
    }

    async function startRender() {
      setRenderedSlides(slides.map(() => null));
      setRenderStatuses(slides.map(() => "idle"));
      await Promise.all([worker(), worker()]);
    }

    void startRender();
    return () => controller.abort();
  }, [productImage, productName, renderVersion, slides]);

  useEffect(() => () => {
    imageUrls.current.forEach((url) => URL.revokeObjectURL(url));
    imageUrls.current.clear();
  }, []);

  async function retrySlide(index: number) {
    setRenderStatuses((current) => replaceAt(current, index, "generating"));
    try {
      const url = await fetchRenderedSlide(slides[index], index, productName, Boolean(productImage));
      const previous = renderedSlides[index];
      if (previous) {
        URL.revokeObjectURL(previous);
        imageUrls.current.delete(previous);
      }
      imageUrls.current.add(url);
      setRenderedSlides((current) => replaceAt(current, index, url));
      setRenderStatuses((current) => replaceAt(current, index, "ready"));
    } catch {
      setRenderStatuses((current) => replaceAt(current, index, "error"));
    }
  }

  const readyCount = renderStatuses.filter((status) => status === "ready").length;
  const errorCount = renderStatuses.filter((status) => status === "error").length;
  const isGenerating = renderStatuses.some((status) => status === "generating" || status === "idle");

  return <section className="infographic-section photo-infographic-section">
    <div className="section-cap section-cap-row"><div><span>AI-ФОТОСЪЁМКА</span><h3>Фотореалистичная лента · {readyCount}/{slides.length || 5}</h3></div><button type="button" className="rerender-slides" disabled={isGenerating} onClick={() => setRenderVersion((value) => value + 1)}>{isGenerating ? "Создаём…" : "Переснять все"}</button></div>
    <div className="photo-render-status"><i className={isGenerating ? "active" : ""} /><span>{isGenerating ? "GigaChat создаёт сцены. Можно продолжать читать — слайды появятся сами." : errorCount ? `${errorCount} слайд(а) нужно повторить.` : "Фотослайды готовы к скачиванию."}</span><small>900 × 1200 PNG</small></div>
    {slides.length ? <div className="slide-deck">{slides.map((slide, index) => {
      const backgroundImage = renderedSlides[index];
      const status = renderStatuses[index] || "idle";
      return <figure className={`market-slide photo-market-slide photo-layout-${(index % 5) + 1}`} key={`${slide.headline}-${index}`}>
        {backgroundImage ? <img className="photo-slide-background" src={backgroundImage} alt="" /> : <div className="photo-slide-loading"><span /><b>{status === "error" ? "Сцена не создалась" : "AI строит свет и окружение"}</b></div>}
        <div className="photo-slide-shade" />
        <div className="slide-role">{String(index + 1).padStart(2, "0")} · {slide.role}</div>
        <div className="slide-badge">{slide.badge}</div>
        <div className="slide-copy"><strong>{slide.headline}</strong><p>{slide.subheadline}</p></div>
        {backgroundImage && productImage ? <div className="exact-product"><img src={productImage} alt={productName} /></div> : null}
        <div className="photo-slide-proof"><b>CF / AI STUDIO</b><span>{productImage ? "AI-сцена + ваше фото" : "AI-визуализация · проверьте товар"}</span></div>
        <figcaption>{status === "error" ? <button type="button" onClick={() => retrySlide(index)}>Повторить генерацию ↻</button> : <button type="button" disabled={!backgroundImage} onClick={() => backgroundImage && downloadSlidePng(slide, index, productName, backgroundImage, productImage)}>{backgroundImage ? "Скачать готовый PNG ↧" : "Создаём фотослайд…"}</button>}</figcaption>
      </figure>;
    })}</div> : <p className="empty-section-note">Модель не вернула слайды. Запустите генерацию ещё раз.</p>}
    <p className="photo-truth-note">Точные тексты накладываются отдельно и не искажаются нейросетью. Если фото товара не добавлено, изображение является визуальной концепцией и требует проверки перед публикацией.</p>
  </section>;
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

async function downloadSlidePng(slide: InfographicSlide, index: number, productName: string, backgroundImage: string, productImage: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1200;
  const context = canvas.getContext("2d");
  if (!context) return;

  const scene = await loadImage(backgroundImage);
  drawImageCover(context, scene, 0, 0, 900, 1200);
  const shade = context.createLinearGradient(0, 0, 0, 760);
  shade.addColorStop(0, "rgba(8,10,14,.88)");
  shade.addColorStop(.52, "rgba(8,10,14,.38)");
  shade.addColorStop(1, "rgba(8,10,14,0)");
  context.fillStyle = shade;
  context.fillRect(0, 0, 900, 820);

  if (productImage) {
    try {
      const image = await loadImage(productImage);
      const scale = Math.min(510 / image.width, 560 / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      const x = 900 - width - 45;
      const y = 1200 - height - 95;
      context.save();
      context.shadowColor = "rgba(0,0,0,.42)";
      context.shadowBlur = 42;
      context.globalCompositeOperation = "source-over";
      context.drawImage(image, x, y, width, height);
      context.restore();
    } catch { /* The generated scene remains usable without the local overlay. */ }
  }

  context.fillStyle = "#FFFFFF";
  context.font = "700 22px Arial";
  context.fillText(`${String(index + 1).padStart(2, "0")} · ${slide.role.toUpperCase()}`, 58, 66);
  context.fillStyle = "#3157D5";
  roundRect(context, 58, 94, Math.min(540, Math.max(160, slide.badge.length * 16 + 48)), 49, 24);
  context.fill();
  context.fillStyle = "#FFFFFF";
  context.font = "800 19px Arial";
  context.fillText(slide.badge.toUpperCase(), 82, 126);

  context.fillStyle = "#FFFFFF";
  context.font = "800 70px Arial";
  const headlineBottom = wrapCanvasText(context, slide.headline, 58, 230, 710, 77, 3);
  context.font = "600 30px Arial";
  wrapCanvasText(context, slide.subheadline, 58, headlineBottom + 38, 610, 42, 3);
  context.fillStyle = "rgba(8,10,14,.78)";
  roundRect(context, 50, 1090, 800, 64, 18);
  context.fill();
  context.fillStyle = "#FFFFFF";
  context.font = "700 17px Arial";
  context.fillText(`CF / AI STUDIO  ·  ${productImage ? "AI-СЦЕНА + ВАШЕ ФОТО" : "AI-ВИЗУАЛИЗАЦИЯ"}`, 76, 1130);

  const link = document.createElement("a");
  link.download = `cardfix-slide-${index + 1}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
  reachYandexGoal("slide_png_download");
}

function drawImageCover(context: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, width: number, height: number) {
  const scale = Math.max(width / image.width, height / image.height);
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  context.drawImage(image, (image.width - sourceWidth) / 2, (image.height - sourceHeight) / 2, sourceWidth, sourceHeight, x, y, width, height);
}

async function fetchRenderedSlide(slide: InfographicSlide, index: number, productName: string, hasProductImage: boolean, signal?: AbortSignal) {
  const response = await fetch("/api/render-slide", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...slide, hasProductImage, index, productName }),
    signal,
  });
  if (!response.ok) throw new Error("image generation failed");
  const blob = await response.blob();
  if (!blob.type.startsWith("image/")) throw new Error("invalid image response");
  return URL.createObjectURL(blob);
}

function replaceAt<T>(items: T[], index: number, value: T) {
  const next = [...items];
  next[index] = value;
  return next;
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

function formatResult(result: AuditResult | CreateResult) {
  const common = [
    `ТОВАР\n${result.productName}`,
    `\nПОДТВЕРЖДЁННЫЕ ФАКТЫ ИЗ БРИФА\n${formatList(result.confirmedFacts || [])}`,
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

async function blobUrlToDataUrl(url: string) {
  const blob = await fetch(url).then((response) => response.blob());
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function buildProjectHtml(result: AuditResult | CreateResult, meta: AuditMeta | null, images: string[]) {
  const cards = result.infographicSlides.map((slide, index) => `
    <article class="slide">
      ${images[index] ? `<img src="${images[index]}" alt="">` : `<div class="placeholder">Фотослайд ещё не создан</div>`}
      <div class="shade"></div>
      <div class="copy"><small>${escapeHtml(slide.role)}</small><b>${escapeHtml(slide.headline)}</b><p>${escapeHtml(slide.subheadline)}</p></div>
    </article>`).join("");
  const text = escapeHtml(formatResult(result));
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(result.productName)} · CardFix AI</title><style>
  :root{color-scheme:light;font-family:"Segoe UI",Arial,sans-serif;color:#151923;background:#f5f6f8}body{max-width:1100px;margin:auto;padding:32px 20px 80px}header{display:flex;justify-content:space-between;gap:20px;border-bottom:1px solid #dfe2e7;padding-bottom:20px}h1{font-size:clamp(32px,6vw,64px);margin:28px 0 8px;letter-spacing:-.04em}header b{color:#3157d5}.meta{color:#667085}.slides{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin:34px 0}.slide{position:relative;aspect-ratio:3/4;overflow:hidden;border-radius:12px;background:#1d222b;color:#fff}.slide img{width:100%;height:100%;object-fit:cover}.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,8,12,.88),rgba(8,8,12,0) 62%)}.copy{position:absolute;inset:20px}.copy small{display:block;color:#b8c5f5;font-weight:800;text-transform:uppercase}.copy b{display:block;margin-top:22px;font-size:clamp(22px,3vw,38px);line-height:1}.copy p{max-width:80%;line-height:1.35}.placeholder{display:grid;height:100%;place-items:center;color:#aaa;padding:20px;text-align:center}pre{white-space:pre-wrap;background:#fff;border:1px solid #dfe2e7;border-radius:12px;padding:24px;line-height:1.55}footer{margin-top:28px;color:#777;font-size:13px}@media print{body{background:#fff}.slide{break-inside:avoid}pre{border:0;padding:0}}</style></head><body><header><strong>CF / <b>AI STUDIO</b></strong><span class="meta">${meta ? `${escapeHtml(meta.provider)} · ${escapeHtml(meta.model)} · ${new Date(meta.generatedAt).toLocaleString("ru-RU")}` : "CardFix AI"}</span></header><h1>${escapeHtml(result.productName)}</h1><p>Комплект сохранён из CardFix AI. Перед публикацией проверьте факты из раздела «Уточнить».</p><section class="slides">${cards}</section><pre>${text}</pre><footer>CardFix AI · автономная копия проекта</footer></body></html>`;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function safeFileName(value: string) {
  return value.toLowerCase().replace(/[^a-zа-яё0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 60) || "project";
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char] || char);
}

function reachYandexGoal(goalName: string) {
  const counterId = process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID;
  if (!counterId || typeof window === "undefined" || typeof window.ym !== "function") return;
  try { window.ym(counterId, "reachGoal", goalName); } catch { /* Analytics must not block the main flow. */ }
}
