import { Suspense } from "react";
import type { Metadata } from "next";
import { AuditForm } from "@/components/audit-form";

export const metadata: Metadata = {
  title: "Создать или проверить карточку товара",
  description:
    "Бесплатно создайте новую карточку товара или проверьте существующую карточку Ozon и Wildberries с помощью AI.",
  alternates: { canonical: "/audit" },
};

export default function AuditPage() {
  return (
    <main className="app-main compact-main">
      <h1 className="visually-hidden">Создать или проверить карточку товара для Ozon и Wildberries</h1>
      <Suspense fallback={null}>
        <AuditForm />
      </Suspense>
    </main>
  );
}
