import { Suspense } from "react";
import { AuditForm } from "@/components/audit-form";

export default function AuditPage() {
  return (
    <main className="app-main compact-main">
      <Suspense fallback={null}>
        <AuditForm />
      </Suspense>
    </main>
  );
}
