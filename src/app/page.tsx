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
          <p className="eyebrow"><span /> Контент-студия для Ozon и Wildberries</p>
          <h1>Не «идеи».<br /><em>Готовая карточка.</em></h1>
          <p className="intro-lead">
            SEO-заголовок, продающий текст и пять фотореалистичных AI-слайдов из одного брифа.
            Добавьте фото товара — скачайте готовую ленту в PNG.
          </p>
          <a className="hero-action" href="#tool">Собрать карточку бесплатно <span>↘</span></a>
          <p className="hero-note">Без регистрации · фото не уходит на сервер</p>
        </div>
        <div className="hero-deck" aria-hidden="true">
          <div className="hero-deck-label">AI PRODUCT SHOOT · 01/05</div>
          <article className="hero-photo-card">
            <Image src="/cardfix-photoreal-hero.png" alt="" fill priority sizes="(max-width: 1000px) 92vw, 43vw" />
            <div className="hero-photo-shade" />
            <span>01 · ОБЛОЖКА</span>
            <b>Порядок<br />начинается здесь</b>
            <i>Фотореалистичная сцена + точный текст</i>
            <small>CF / AI STUDIO</small>
          </article>
          <div className="hero-ai-stamp"><strong>AI</strong><span>PHOTO + SEO<br />+ COPY</span></div>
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
