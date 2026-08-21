"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Marketplace = "Ozon" | "Wildberries";
type AuditMode = "audit" | "create";

type AuditResult = {
  mode: "audit";
  score: number;
  summary: string;
  mainProblems: string[];
  seoTitle: string;
  blockers: string[];
  recommendations: string[];
  firstFixes: string[];
};

type CreateResult = {
  mode: "create";
  seoTitle: string;
  improvedDescription: string;
  keywords: string[];
  infographicIdeas: string[];
  objections: string[];
  characteristicsIdeas: string[];
  improvementPlan: string[];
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
  goal: "Сделать заголовок понятнее и повысить конверсию",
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
  const mode: AuditMode = searchParams.get("mode") === "create" ? "create" : "audit";
  const [auditForm, setAuditForm] = useState(initialAuditForm);
  const [createForm, setCreateForm] = useState(initialCreateForm);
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
    router.replace(`/?mode=${nextMode}`, { scroll: false });
    reachYandexGoal(nextMode === "audit" ? "mode_audit_selected" : "mode_create_selected");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    reachYandexGoal("audit_submit");
    setIsLoading(true);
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
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Не удалось получить результат. Попробуйте ещё раз.",
      );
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
      setCopiedLabel("");
      setError("Не удалось скопировать автоматически. Выделите текст вручную.");
    }
  }

  return (
    <div className="workbench">
      <div className="task-switch" aria-label="Выбор задачи">
        <ModeButton number="01" isActive={mode === "audit"} title="Проверить готовую" subtitle="Найти ошибки и точки роста" onClick={() => switchMode("audit")} />
        <ModeButton number="02" isActive={mode === "create"} title="Создать карточку" subtitle="Получить тексты и структуру" onClick={() => switchMode("create")} />
      </div>

      <div className="workbench-grid">
        <form onSubmit={handleSubmit} className="editor-panel">
          <div className="panel-heading">
            <div><p className="eyebrow">Входные данные</p><h2>{mode === "audit" ? "Что проверяем" : "Что создаём"}</h2></div>
            <button type="button" className="example-button" onClick={() => {
              if (mode === "audit") setAuditForm(auditExample);
              else setCreateForm(createExample);
              setError("");
            }}>Заполнить пример</button>
          </div>

          <MarketplaceField value={mode === "audit" ? auditForm.marketplace : createForm.marketplace} onChange={(marketplace) => {
            if (mode === "audit") setAuditForm({ ...auditForm, marketplace });
            else setCreateForm({ ...createForm, marketplace });
          }} />

          {mode === "audit" ? <AuditFields form={auditForm} setForm={setAuditForm} /> : <CreateFields form={createForm} setForm={setCreateForm} />}

          {error ? <div className="form-error" role="alert"><span aria-hidden="true">!</span><p>{error}</p></div> : null}

          <button type="submit" disabled={isLoading} className="primary-action">
            <span>{isLoading ? "Анализируем данные…" : mode === "audit" ? "Проверить карточку" : "Создать материалы"}</span>
            <span aria-hidden="true">→</span>
          </button>
          <p className="submit-note">Бесплатно · без регистрации · результат сразу на экране</p>
        </form>

        <section id="cardfix-result" className="result-panel" aria-live="polite">
          <div className="panel-heading result-heading">
            <div><p className="eyebrow">{resultMeta ? `${resultMeta.provider} · ${resultMeta.model}` : "AI-результат"}</p><h2>{result ? "Результат модели" : "Что вы получите"}</h2></div>
            {result ? <button type="button" className="copy-all-button" onClick={() => copyText(resultText, "all")}>{copiedLabel === "all" ? "Скопировано" : "Копировать всё"}</button> : null}
          </div>
          {isLoading ? <LoadingState mode={mode} /> : result ? (
            <><AiReceipt meta={resultMeta} />{result.mode === "audit" ? <AuditResultView result={result} copiedLabel={copiedLabel} onCopy={copyText} /> : <CreateResultView result={result} copiedLabel={copiedLabel} onCopy={copyText} />}</>
          ) : <EmptyResult mode={mode} />}
        </section>
      </div>
    </div>
  );
}

function ModeButton({ number, isActive, title, subtitle, onClick }: { number: string; isActive: boolean; title: string; subtitle: string; onClick: () => void }) {
  return <button type="button" onClick={onClick} aria-pressed={isActive} className="task-button"><span className="task-number">{number}</span><span><strong>{title}</strong><small>{subtitle}</small></span><span className="task-radio" aria-hidden="true" /></button>;
}

function AuditFields({ form, setForm }: { form: typeof initialAuditForm; setForm: (form: typeof initialAuditForm) => void }) {
  return <div className="form-stack">
    <label className="field-label"><span>Название и описание карточки <b>*</b></span><small>Скопируйте текст из карточки — так проверка будет точной</small><textarea required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={7} placeholder="Название товара, описание, характеристики и преимущества…" /></label>
    <label className="field-label"><span>Ссылка на карточку</span><small>Необязательно — пригодится, чтобы сохранить источник</small><input type="url" value={form.productUrl} onChange={(event) => setForm({ ...form, productUrl: event.target.value })} placeholder="https://www.ozon.ru/product/…" /></label>
    <details className="extra-fields"><summary>Добавить отзывы и цель проверки</summary><div className="form-stack">
      <label className="field-label"><span>Отзывы покупателей</span><textarea value={form.reviews} onChange={(event) => setForm({ ...form, reviews: event.target.value })} rows={4} placeholder="Частые жалобы, вопросы или цитаты из отзывов" /></label>
      <label className="field-label"><span>Цель проверки</span><input value={form.goal} onChange={(event) => setForm({ ...form, goal: event.target.value })} placeholder="Например: повысить конверсию" /></label>
    </div></details>
  </div>;
}

function CreateFields({ form, setForm }: { form: typeof initialCreateForm; setForm: (form: typeof initialCreateForm) => void }) {
  return <div className="form-stack">
    <label className="field-label"><span>Категория товара <b>*</b></span><input required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} placeholder="Например: косметика / уход за волосами" /></label>
    <label className="field-label"><span>Что за товар <b>*</b></span><small>Опишите простыми словами: назначение, состав, размер, комплектацию</small><textarea required value={form.productDescription} onChange={(event) => setForm({ ...form, productDescription: event.target.value })} rows={6} placeholder="Например: набор из 10 контейнеров для хранения продуктов…" /></label>
    <label className="field-label"><span>Главные преимущества</span><textarea value={form.benefits} onChange={(event) => setForm({ ...form, benefits: event.target.value })} rows={4} placeholder="Материал, удобство, комплектация, гарантия, результат" /></label>
    <details className="extra-fields"><summary>Добавить аудиторию и вопросы покупателей</summary><div className="form-stack">
      <label className="field-label"><span>Для кого товар</span><input value={form.audience} onChange={(event) => setForm({ ...form, audience: event.target.value })} placeholder="Например: родители, дачники, владельцы авто" /></label>
      <label className="field-label"><span>Отзывы или частые вопросы</span><textarea value={form.questions} onChange={(event) => setForm({ ...form, questions: event.target.value })} rows={4} placeholder="Что спрашивают и в чём сомневаются покупатели" /></label>
    </div></details>
  </div>;
}

function MarketplaceField({ value, onChange }: { value: Marketplace; onChange: (marketplace: Marketplace) => void }) {
  return <fieldset className="marketplace-field"><legend>Маркетплейс</legend><div>{(["Ozon", "Wildberries"] as Marketplace[]).map((marketplace) => <button key={marketplace} type="button" aria-pressed={value === marketplace} className={value === marketplace ? "active" : ""} onClick={() => onChange(marketplace)}><span className={marketplace === "Ozon" ? "market-dot ozon" : "market-dot wb"} />{marketplace}</button>)}</div></fieldset>;
}

function EmptyResult({ mode }: { mode: AuditMode }) {
  const auditItems = [["Оценка 0–100", "Поймёте текущее качество карточки"], ["Ошибки и барьеры", "Что мешает показам и продажам"], ["Новый заголовок", "Готовый SEO-вариант для карточки"], ["План исправлений", "Что менять первым и почему"]];
  const createItems = [["SEO-заголовок", "Готовый вариант под маркетплейс"], ["Описание товара", "Структурированный продающий текст"], ["Ключевые фразы", "Пять поисковых формулировок"], ["Идеи инфографики", "Содержание для будущих слайдов"]];
  return <div className="empty-result"><div className="result-preview-label"><span className="pulse-dot" />GigaChat готов к анализу</div><div className="ai-explainer"><strong>Это не набор готовых фраз</strong><p>Модель прочитает именно ваши данные, свяжет характеристики с выгодами и соберёт новый ответ для конкретного товара.</p></div><div className="result-map">{(mode === "audit" ? auditItems : createItems).map(([title, text], index) => <div className="result-map-item" key={title}><span>{String(index + 1).padStart(2, "0")}</span><div><strong>{title}</strong><p>{text}</p></div></div>)}</div><div className="free-callout"><strong>Весь AI-результат бесплатный</strong><span>Без скрытого тарифа и формы оплаты</span></div></div>;
}

function LoadingState({ mode }: { mode: AuditMode }) {
  return <div className="loading-state" role="status"><div className="loader-orbit" aria-hidden="true"><span /></div><p className="ai-live-label"><i /> GigaChat работает</p><h3>{mode === "audit" ? "Модель читает карточку" : "Модель создаёт материалы"}</h3><p>Это не локальный шаблон: данные отправлены AI-модели для смыслового анализа.</p><ol className="ai-steps"><li className="done"><span>✓</span>Контекст товара передан</li><li className="active"><span>AI</span>Анализируем смысл и выгоды</li><li><span>03</span>Собираем структурированный ответ</li></ol></div>;
}

function AiReceipt({ meta }: { meta: AuditMeta | null }) {
  if (!meta) return null;
  return <div className="ai-receipt"><span className="ai-receipt-mark">AI</span><div><strong>Ответ создан моделью {meta.model}</strong><p>Уникальная генерация по введённым данным · {new Date(meta.generatedAt).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}</p></div></div>;
}

function AuditResultView({ result, copiedLabel, onCopy }: { result: AuditResult; copiedLabel: string; onCopy: (text: string, label: string) => void }) {
  return <div className="result-content"><div className="score-row"><div className="score-badge"><strong>{result.score}</strong><span>/100</span></div><div><strong>Оценка карточки</strong><p>{result.summary}</p></div></div><ResultTextBlock title="Новый SEO-заголовок" text={result.seoTitle} copyId="seo" copiedLabel={copiedLabel} onCopy={onCopy} highlighted /><ResultListBlock title="Главные ошибки" items={result.mainProblems} tone="danger" /><ResultListBlock title="Что мешает продаже" items={result.blockers} tone="danger" /><ResultListBlock title="Рекомендации" items={result.recommendations} /><ResultListBlock title="Исправить в первую очередь" items={result.firstFixes} tone="priority" /></div>;
}

function CreateResultView({ result, copiedLabel, onCopy }: { result: CreateResult; copiedLabel: string; onCopy: (text: string, label: string) => void }) {
  return <div className="result-content"><ResultTextBlock title="SEO-заголовок" text={result.seoTitle} copyId="seo" copiedLabel={copiedLabel} onCopy={onCopy} highlighted /><ResultTextBlock title="Описание карточки" text={result.improvedDescription} copyId="description" copiedLabel={copiedLabel} onCopy={onCopy} /><ResultListBlock title="Ключевые фразы" items={result.keywords} tags /><ResultListBlock title="Идеи для инфографики" items={result.infographicIdeas} /><ResultListBlock title="Возражения покупателей" items={result.objections} tone="danger" /><ResultListBlock title="Добавить в характеристики" items={result.characteristicsIdeas} /><ResultListBlock title="План доработки" items={result.improvementPlan} tone="priority" /></div>;
}

function ResultTextBlock({ title, text, copyId, copiedLabel, onCopy, highlighted = false }: { title: string; text: string; copyId: string; copiedLabel: string; onCopy: (text: string, label: string) => void; highlighted?: boolean }) {
  return <section className={`result-block${highlighted ? " highlighted" : ""}`}><div className="result-block-title"><h3>{title}</h3><button type="button" onClick={() => onCopy(text, copyId)}>{copiedLabel === copyId ? "Готово" : "Копировать"}</button></div><p>{text}</p></section>;
}

function ResultListBlock({ title, items, tone = "default", tags = false }: { title: string; items: string[]; tone?: "default" | "danger" | "priority"; tags?: boolean }) {
  return <section className={`result-block tone-${tone}`}><div className="result-block-title"><h3>{title}</h3></div>{tags ? <div className="tag-list">{items.map((item) => <span key={item}>{item}</span>)}</div> : <ol className="result-list">{items.map((item, index) => <li key={`${item}-${index}`}><span>{index + 1}</span><p>{item}</p></li>)}</ol>}</section>;
}

function formatResult(result: AuditResult | CreateResult) {
  if (result.mode === "audit") return [`ОЦЕНКА: ${result.score}/100`, `\nКРАТКИЙ ВЫВОД\n${result.summary}`, `\nНОВЫЙ SEO-ЗАГОЛОВОК\n${result.seoTitle}`, `\nГЛАВНЫЕ ОШИБКИ\n${formatList(result.mainProblems)}`, `\nЧТО МЕШАЕТ ПРОДАЖЕ\n${formatList(result.blockers)}`, `\nРЕКОМЕНДАЦИИ\n${formatList(result.recommendations)}`, `\nИСПРАВИТЬ В ПЕРВУЮ ОЧЕРЕДЬ\n${formatList(result.firstFixes)}`].join("\n");
  return [`SEO-ЗАГОЛОВОК\n${result.seoTitle}`, `\nОПИСАНИЕ КАРТОЧКИ\n${result.improvedDescription}`, `\nКЛЮЧЕВЫЕ ФРАЗЫ\n${formatList(result.keywords)}`, `\nИДЕИ ДЛЯ ИНФОГРАФИКИ\n${formatList(result.infographicIdeas)}`, `\nВОЗРАЖЕНИЯ ПОКУПАТЕЛЕЙ\n${formatList(result.objections)}`, `\nДОБАВИТЬ В ХАРАКТЕРИСТИКИ\n${formatList(result.characteristicsIdeas)}`, `\nПЛАН ДОРАБОТКИ\n${formatList(result.improvementPlan)}`].join("\n");
}

function formatList(items: string[]) { return items.map((item, index) => `${index + 1}. ${item}`).join("\n"); }

function reachYandexGoal(goalName: string) {
  const counterId = process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID;
  if (!counterId || typeof window === "undefined" || typeof window.ym !== "function") return;
  try { window.ym(counterId, "reachGoal", goalName); } catch { /* Analytics must not block the main flow. */ }
}
