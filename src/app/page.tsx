import { Suspense } from "react";
import { AuditForm } from "@/components/audit-form";

export default function Home() {
  return (
    <main className="app-main">
      <section className="intro">
        <div className="intro-copy">
          <p className="eyebrow"><span /> Seller tool · Ozon + Wildberries</p>
          <h1>Карточка,<br /><em>за которую цепляется глаз.</em></h1>
          <p className="intro-lead">
            Проверьте готовую карточку или создайте новую. Полный результат — сразу,
            бесплатно и без регистрации.
          </p>
          <div className="intro-proof">
            <span><b>01</b> Текст</span>
            <span><b>02</b> SEO</span>
            <span><b>03</b> Инфографика</span>
          </div>
        </div>
        <div className="card-showcase" aria-hidden="true">
          <div className="showcase-label"><i /> CARD SCAN · LIVE</div>
          <div className="market-card back-card"><span>WB</span></div>
          <div className="market-card front-card">
            <div className="product-visual">
              <span className="product-cap" />
              <span className="product-body"><i>10</i><small>шт</small></span>
              <span className="product-shadow" />
            </div>
            <div className="product-copy">
              <span>Хранение / кухня</span>
              <strong>Набор герметичных контейнеров</strong>
              <div><i /><i /><i /><i /><i /></div>
            </div>
            <div className="scan-line" />
          </div>
          <div className="score-sticker ai-sticker"><strong>AI</strong><span>анализ<br />смысла</span></div>
          <div className="showcase-note">GigaChat · не шаблонный скрипт</div>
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
