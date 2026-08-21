import { Suspense } from "react";
import Image from "next/image";
import type { Metadata } from "next";
import { AuditForm } from "@/components/audit-form";

export const metadata: Metadata = {
  title: "Создание карточек для Ozon и Wildberries с помощью AI",
  description:
    "Создайте SEO-заголовок, продающее описание и пять фотореалистичных слайдов для карточки Ozon или Wildberries бесплатно.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <main className="app-main">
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
    </main>
  );
}
