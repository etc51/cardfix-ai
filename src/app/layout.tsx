import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "CardFix AI — карточка маркетплейса под ключ",
  description:
    "SEO-заголовок, продающий текст и пять фотореалистичных AI-слайдов для Ozon и Wildberries.",
};

const yandexMetrikaId = process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>
        {yandexMetrikaId ? (
          <>
            <Script id="yandex-metrika" strategy="afterInteractive">
              {`
                (function(m,e,t,r,i,k,a){
                  m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
                  m[i].l=1*new Date();
                  for (var j = 0; j < document.scripts.length; j++) {
                    if (document.scripts[j].src === r) { return; }
                  }
                  k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
                })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");

                ym(${yandexMetrikaId}, "init", {
                  clickmap: true,
                  trackLinks: true,
                  accurateTrackBounce: true,
                  webvisor: true
                });
              `}
            </Script>
            <noscript>
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://mc.yandex.ru/watch/${yandexMetrikaId}`}
                  style={{ position: "absolute", left: "-9999px" }}
                  alt=""
                />
              </div>
            </noscript>
          </>
        ) : null}
        <header className="site-header">
          <div className="header-inner">
            <Link href="/" className="brand">
              <span className="brand-mark">CF</span>
              <span>CardFix <b>AI</b></span>
            </Link>
            <div className="header-actions">
              <span className="free-status"><i /> Бесплатная AI-студия</span>
              <Link href="/?mode=create#tool" className="header-cta">Собрать карточку <span>↘</span></Link>
            </div>
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <div className="footer-inner">
            <p>CardFix AI · SEO, тексты и инфографика для маркетплейсов</p>
            <p>Ozon · Wildberries · бесплатно</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
