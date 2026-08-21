import Link from "next/link";
import type { Metadata } from "next";
import { blogPosts } from "@/lib/blog-posts";

export const metadata: Metadata = {
  title: "Блог о карточках Ozon и Wildberries",
  description: "Практические инструкции для продавцов: SEO карточек, инфографика, описания, отзывы и повышение конверсии на Ozon и Wildberries.",
  keywords: ["блог о маркетплейсах", "карточка товара Ozon", "карточка товара Wildberries", "SEO маркетплейсов", "инфографика карточки товара"],
  alternates: { canonical: "/blog" },
};

const sections = [...new Set(blogPosts.map((post) => post.section))];

export default function BlogPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <div className="mb-8 max-w-3xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">Блог</p>
        <h1 className="text-3xl font-semibold tracking-normal sm:text-4xl">Карточки товаров для Ozon и Wildberries: инструкции и SEO</h1>
        <p className="mt-4 leading-7 text-[var(--muted)]">Практические материалы для продавцов: создание и аудит карточек, поисковые заголовки, описания без переспама и фотореалистичная инфографика для маркетплейсов.</p>
      </div>
      <nav aria-label="Темы блога" className="mb-8 flex flex-wrap gap-2">
        {sections.map((section) => <span key={section} className="border border-[var(--line)] bg-white px-3 py-2 text-sm font-medium text-[var(--muted)]">{section}</span>)}
      </nav>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {blogPosts.map((post) => (
          <article key={post.slug} className="flex flex-col border border-[var(--line)] bg-white p-5">
            <p className="text-sm font-semibold text-[var(--accent)]">{post.section}</p>
            <h2 className="mt-3 text-xl font-semibold leading-7"><Link className="hover:text-[var(--accent)]" href={`/blog/${post.slug}`}>{post.title}</Link></h2>
            <p className="mt-3 flex-1 leading-7 text-[var(--muted)]">{post.excerpt}</p>
            <Link href={`/blog/${post.slug}`} className="mt-5 border-t border-[var(--line)] pt-4 text-sm font-semibold text-[var(--accent)]">Читать инструкцию →</Link>
          </article>
        ))}
      </div>
      <section className="mt-10 border border-[var(--line)] bg-[#f4f6f1] p-6">
        <h2 className="text-2xl font-semibold">Создайте карточку по фактам о товаре</h2>
        <p className="mt-3 max-w-3xl leading-7 text-[var(--muted)]">CardFix AI подготовит SEO-заголовок, описание, поисковые фразы и пять фотореалистичных слайдов. Неизвестные характеристики попадут в отдельный список для проверки.</p>
        <Link href="/audit?mode=create" className="mt-5 inline-block bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white">Создать карточку бесплатно</Link>
      </section>
    </main>
  );
}
