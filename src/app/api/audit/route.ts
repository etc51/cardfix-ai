import { NextResponse } from "next/server";
import {
  AuditApiRequest,
  AuditRequest,
  CreateRequest,
  generateAuditResult,
  generateCreateResult,
  validateAuditPayload,
} from "@/lib/audit-service";
import { getSafeGigaChatError } from "@/lib/gigachat-client";
import { guardApiRequest } from "@/lib/api-guard";

const fallbackError =
  "GigaChat временно не ответил. Попробуйте повторить запрос через минуту.";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const blocked = guardApiRequest(request, {
    limit: 5,
    maxBodyBytes: 32 * 1024,
    namespace: "audit",
    windowMs: 10 * 60 * 1000,
  });
  if (blocked) return blocked;

  let body: AuditApiRequest;

  try {
    body = (await request.json()) as AuditApiRequest;
  } catch {
    return NextResponse.json({ error: "Некорректный JSON в запросе" }, { status: 400 });
  }

  if ((body as AuditApiRequest & { website?: unknown }).website) {
    return NextResponse.json({ error: "Запрос отклонён." }, { status: 400 });
  }

  const mode = body.mode || "audit";
  const validationError = validateAuditPayload(body);

  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  try {
    const result =
      mode === "create"
        ? await generateCreateResult(body as CreateRequest)
        : await generateAuditResult(body as AuditRequest);

    return NextResponse.json({
      result,
      meta: {
        generatedAt: new Date().toISOString(),
        model: process.env.GIGACHAT_MODEL || "GigaChat-Max",
        provider: "GigaChat",
      },
    });
  } catch (error) {
    const safeError = getSafeGigaChatError(error);
    console.error("GigaChat audit request failed:", safeError.type, safeError.code || "");
    return NextResponse.json(
      { code: safeError.code, error: fallbackError, errorType: safeError.type },
      { status: 503 },
    );
  }
}

export function GET() {
  return NextResponse.json(
    { error: "Метод GET не поддерживается. Отправьте POST-запрос с данными формы." },
    { status: 405 },
  );
}
