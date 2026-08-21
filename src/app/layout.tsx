import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import "./globals.css";

const siteUrl = "https://cardfix-ai.vercel.app";
const siteDescription =
  "Бесплатная AI-студия для продавцов Ozon и Wildberries: SEO-заголовок, продающее описание и пять фотореалистичных слайдов карточки товара.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "CardFix AI",
  title: {
    default: "CardFix AI — создание карточек для Ozon и Wildberries",
    template: "%s · CardFix AI",
  },
  description: siteDescription,
  keywords: [
    "создать карточку товара",
    "создание карточек маркетплейсов",
    "карточка Ozon",
    "карточка Wildberries",
    "карточка товара под ключ",
    "инфографика для маркетплейсов",
    "дизайн карточки товара",
    "фотослайды для маркетплейсов",
    "SEO карточки товара",
    "SEO оптимизация Ozon",
    "SEO оптимизация Wildberries",
    "описание товара для маркетплейса",
    "продающее описание товара",
    "заголовок карточки товара",
    "ключевые слова Ozon",
    "ключевые слова Wildberries",
    "аудит карточки товара",
    "анализ карточки маркетплейса",
    "улучшить карточку товара",
    "повысить конверсию карточки",
    "AI для маркетплейсов",
    "нейросеть для карточек товара",
    "генератор карточек товара",
    "бесплатно создать карточку товара",
  ],
  authors: [{ name: "CardFix AI", url: siteUrl }],
  creator: "CardFix AI",
  publisher: "CardFix AI",
  category: "ecommerce",
  formatDetection: { address: false, email: false, telephone: false },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: siteUrl,
    siteName: "CardFix AI",
    title: "CardFix AI — карточка маркетплейса под ключ",
    description: siteDescription,
    images: [{
      url: "/cardfix-photoreal-hero.png",
      width: 1080,
      height: 1456,
      alt: "Фотореалистичная карточка товара, созданная CardFix AI",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CardFix AI — карточки для маркетплейсов",
    description: siteDescription,
    images: ["/cardfix-photoreal-hero.png"],
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    yandex: process.env.NEXT_PUBLIC_YANDEX_SITE_VERIFICATION,
  },
};

const yandexMetrikaId = process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "CardFix AI",
        description: siteDescription,
        inLanguage: "ru-RU",
      },
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/#application`,
        name: "CardFix AI",
        url: siteUrl,
        description: siteDescription,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        inLanguage: "ru-RU",
        isAccessibleForFree: true,
        browserRequirements: "Современный браузер с поддержкой JavaScript",
        featureList: [
          "SEO-заголовок карточки товара",
          "Продающее описание для Ozon и Wildberries",
          "Ключевые фразы для маркетплейсов",
          "Фотореалистичные AI-слайды",
          "Аудит карточки товара",
        ],
        offers: { "@type": "Offer", price: "0", priceCurrency: "RUB" },
      },
    ],
  };

  return (
    <html lang="ru">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />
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
              <Link href="/blog" className="header-blog-link">Блог</Link>
              <Link href="/?mode=create#tool" className="header-cta">Собрать карточку <span>↘</span></Link>
            </div>
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <div className="footer-inner">
            <p>CardFix AI · SEO, тексты и AI-фотослайды для маркетплейсов</p>
            <nav aria-label="Ссылки в подвале">
              <Link href="/">Главная</Link>
              <Link href="/audit?mode=create">Создать карточку</Link>
              <Link href="/blog">Блог</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
