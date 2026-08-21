import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blogPosts, getBlogPost } from "@/lib/blog-posts";

const siteUrl = "https://cardfix-ai.vercel.app";

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: "article", url: `/blog/${post.slug}`, title: post.title, description: post.description, publishedTime: post.publishedAt, modifiedTime: post.publishedAt, section: post.section, images: ["/cardfix-photoreal-hero.png"] },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Article", headline: post.title, description: post.description, datePublished: post.publishedAt, dateModified: post.publishedAt, inLanguage: "ru-RU", mainEntityOfPage: `${siteUrl}/blog/${post.slug}`, author: { "@type": "Organization", name: "CardFix AI" }, publisher: { "@type": "Organization", name: "CardFix AI", url: siteUrl }, image: `${siteUrl}/cardfix-photoreal-hero.png` },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Главная", item: siteUrl }, { "@type": "ListItem", position: 2, name: "Блог", item: `${siteUrl}/blog` }, { "@type": "ListItem", position: 3, name: post.title, item: `${siteUrl}/blog/${post.slug}` }] },
      { "@type": "FAQPage", mainEntity: post.faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) },
    ],
  };
  const related = blogPosts.filter((item) => item.slug !== post.slug).slice(0, 3);
  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <nav aria-label="Хлебные крошки" className="mb-7 flex flex-wrap gap-2 text-sm text-[var(--muted)]"><Link href="/">Главная</Link><span>→</span><Link href="/blog">Блог</Link><span>→</span><span>{post.section}</span></nav>
      <article>
        <header className="border-b border-[var(--line)] pb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">{post.section}</p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{post.title}</h1>
          <p className="mt-5 text-lg leading-8 text-[var(--muted)]">{post.description}</p>
          <p className="mt-4 text-sm text-[var(--muted)]">Обновлено: 22 августа 2026 · CardFix AI</p>
        </header>
        <div className="prose-cardfix">
          {post.sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}{section.bullets ? <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul> : null}</section>)}
        </div>
        <section className="mt-10 border-t border-[var(--line)] pt-8">
          <h2 className="text-3xl font-semibold">Частые вопросы</h2>
          <div className="mt-5 grid gap-3">{post.faq.map((item) => <details key={item.question} className="border border-[var(--line)] bg-white p-5"><summary className="cursor-pointer font-semibold">{item.question}</summary><p className="mt-3 leading-7 text-[var(--muted)]">{item.answer}</p></details>)}</div>
        </section>
        <section className="mt-10 bg-[var(--night)] p-7 text-white">
          <h2 className="text-2xl font-semibold">Соберите карточку товара бесплатно</h2>
          <p className="mt-3 max-w-2xl leading-7 text-[#c1cada]">Введите подтверждённые характеристики — CardFix AI подготовит SEO, описание и фотослайды для Ozon или Wildberries.</p>
          <Link href="/audit?mode=create" className="mt-5 inline-block bg-[var(--lime)] px-5 py-3 font-semibold text-[var(--night)]">Создать карточку →</Link>
        </section>
      </article>
      <aside className="mt-12 border-t border-[var(--line)] pt-8">
        <h2 className="text-2xl font-semibold">Другие инструкции</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">{related.map((item) => <Link key={item.slug} href={`/blog/${item.slug}`} className="border border-[var(--line)] bg-white p-4 font-semibold leading-6 hover:text-[var(--accent)]">{item.title}</Link>)}</div>
      </aside>
    </main>
  );
}
