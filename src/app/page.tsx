import { Suspense } from "react";
import { AuditForm } from "@/components/audit-form";

export default function Home() {
  return (
    <main className="app-main">
      <section className="intro">
        <div className="intro-copy">
          <p className="eyebrow"><span /> Контент-студия для Ozon и Wildberries</p>
          <h1>Не «идеи».<br /><em>Готовая карточка.</em></h1>
          <p className="intro-lead">
            SEO-заголовок, продающий текст и пять слайдов инфографики из одного брифа.
            Добавьте фото товара — скачайте готовые PNG-макеты.
          </p>
          <a className="hero-action" href="#tool">Собрать карточку бесплатно <span>↘</span></a>
          <p className="hero-note">Без регистрации · фото не уходит на сервер</p>
        </div>
        <div className="hero-deck" aria-hidden="true">
          <div className="hero-deck-label">ОДИН БРИФ → ГОТОВАЯ ЛЕНТА</div>
          <article className="hero-slide hero-slide-one"><span>01 · ОБЛОЖКА</span><b>Порядок<br />на кухне</b><i>10 контейнеров</i><div className="hero-product"><em>10</em><small>шт</small></div></article>
          <article className="hero-slide hero-slide-two"><span>02 · ВЫГОДА</span><b>Не протекают</b><i>Герметичные крышки</i></article>
          <article className="hero-slide hero-slide-three"><span>03 · ХРАНЕНИЕ</span><b>Меньше места</b><i>Складываются друг в друга</i></article>
          <div className="hero-ai-stamp"><strong>AI</strong><span>SEO + COPY<br />+ DESIGN</span></div>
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
