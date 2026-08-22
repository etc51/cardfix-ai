import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { AuditForm } from "@/components/audit-form";

export const metadata: Metadata = {
  title: "Создание карточек для Ozon и Wildberries с помощью AI",
  description:
    "Создайте SEO-заголовок, продающее описание и пять фотореалистичных слайдов для карточки Ozon или Wildberries бесплатно.",
  alternates: { canonical: "/" },
  keywords: [
    "создать карточку товара бесплатно",
    "создание карточки Ozon",
    "создание карточки Wildberries",
    "AI карточка маркетплейса",
    "SEO описание товара",
    "инфографика карточки товара",
    "фотореалистичные слайды товара",
  ],
};

export default function Home() {
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      { "@type": "Question", name: "Можно ли создать карточку товара бесплатно?", acceptedAnswer: { "@type": "Answer", text: "Да. CardFix AI работает без регистрации и готовит SEO, описание и структуру фотослайдов по вашему брифу." } },
      { "@type": "Question", name: "Подходит ли сервис для Ozon и Wildberries?", acceptedAnswer: { "@type": "Answer", text: "Да. Пользователь выбирает площадку, после чего структура карточки и формулировки адаптируются под выбранный маркетплейс." } },
      { "@type": "Question", name: "Выдумывает ли AI характеристики товара?", acceptedAnswer: { "@type": "Answer", text: "Неизвестные данные выносятся в отдельный список для проверки перед публикацией." } },
    ],
  };

  return (
    <main className="app-main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData).replace(/</g, "\\u003c") }} />
      <section className="intro">
        <div className="intro-copy">
          <p className="eyebrow">AI-инструмент для Ozon и Wildberries</p>
          <h1>Карточка товара, <em>готовая к публикации.</em></h1>
          <p className="intro-lead">
            Заполните один бриф и получите SEO-заголовок, описание и пять фотореалистичных слайдов.
            Без общих советов и выдуманных характеристик.
          </p>
          <div className="hero-actions">
            <a className="hero-action" href="#tool">Создать карточку <span>→</span></a>
            <Link className="hero-secondary" href="/?mode=audit#tool">Проверить готовую карточку</Link>
          </div>
          <div className="hero-proof" aria-label="Условия сервиса">
            <span>Бесплатно</span><span>Без регистрации</span><span>Фото остаётся в браузере</span>
          </div>
        </div>
        <div className="hero-deck">
          <article className="hero-photo-card" aria-label="Пример фотореалистичного кадра товара">
            <Image src="/cardfix-photoreal-hero.png" alt="" fill priority sizes="(max-width: 1000px) 92vw, 43vw" />
            <div className="hero-photo-caption"><span>Пример AI-сцены</span><b>Ваш товар остаётся главным</b></div>
          </article>
          <aside className="hero-output-sheet" aria-label="Состав готового комплекта">
            <p>Готовый комплект</p>
            <ol>
              <li><span>01</span><div><b>SEO</b><small>Заголовок и запросы</small></div></li>
              <li><span>02</span><div><b>Текст</b><small>Описание и выгоды</small></div></li>
              <li><span>03—07</span><div><b>Слайды</b><small>Пять PNG 900 × 1200</small></div></li>
            </ol>
            <footer><span>GigaChat</span><span>Только факты из брифа</span></footer>
          </aside>
        </div>
      </section>
      <section id="tool" className="tool-section">
        <div className="tool-shell">
          <Suspense fallback={null}>
            <AuditForm />
          </Suspense>
        </div>
      </section>
      <section className="seo-home-section" aria-labelledby="seo-home-title">
        <div className="seo-home-shell">
          <div className="seo-home-intro">
            <p>КАРТОЧКА ТОВАРА ПОД КЛЮЧ</p>
            <h2 id="seo-home-title">Создание карточек для Ozon и Wildberries с помощью AI</h2>
            <span>CardFix AI превращает характеристики товара в готовый комплект для маркетплейса: поисковый заголовок, понятное описание, ключевые фразы и пять фотореалистичных слайдов. Сервис подходит для новой карточки и для аудита существующей выдачи.</span>
          </div>
          <div className="seo-service-grid">
            <article><h3>SEO карточки товара</h3><p>Собираем релевантные запросы, заголовок и описание без повторов и поискового спама. Неизвестные свойства не выдаются за факты.</p></article>
            <article><h3>Инфографика для маркетплейсов</h3><p>Создаём визуальную ленту: обложка, выгоды, применение, детали и ответы на сомнения покупателя. Готовые слайды скачиваются в PNG.</p></article>
            <article><h3>Аудит карточки Ozon и WB</h3><p>Проверяем первый экран, тексты, характеристики и возражения перед рекламой. На выходе — конкретные проблемы и приоритет исправлений.</p></article>
          </div>
          <div className="seo-market-links">
            <h2>Инструкции для продавцов маркетплейсов</h2>
            <div>
              <Link href="/blog/sozdat-kartochku-ozon-s-ai">Как создать карточку Ozon</Link>
              <Link href="/blog/sozdat-kartochku-wildberries">Как оформить карточку Wildberries</Link>
              <Link href="/blog/seo-zagolovok-ozon-wildberries">SEO-заголовок карточки товара</Link>
              <Link href="/blog/infografika-kartochki-tovara">Инфографика для карточки товара</Link>
            </div>
          </div>
          <div className="seo-faq">
            <h2>Частые вопросы</h2>
            <details><summary>Можно ли создать карточку товара бесплатно?</summary><p>Да. CardFix AI работает без регистрации и готовит SEO, описание и структуру фотослайдов по вашему брифу.</p></details>
            <details><summary>Подходит ли сервис одновременно для Ozon и Wildberries?</summary><p>Да. В форме выбирается площадка, после чего структура карточки и формулировки адаптируются под выбранный маркетплейс.</p></details>
            <details><summary>Выдумывает ли AI характеристики товара?</summary><p>Неизвестные данные выносятся в отдельный список. Перед публикацией продавец проверяет размеры, материал, совместимость и другие факты.</p></details>
          </div>
        </div>
      </section>
    </main>
  );
}
