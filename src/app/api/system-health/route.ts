import { NextResponse } from "next/server";
import {
  getGigaChatAgentDiagnostics,
  getGigaChatCaDiagnostics,
  getGigaChatEnvDiagnostics,
} from "@/lib/gigachat-client";

export const runtime = "nodejs";

export function GET() {
  const env = getGigaChatEnvDiagnostics();
  const ca = getGigaChatCaDiagnostics();
  const agent = getGigaChatAgentDiagnostics();
  const integrations = {
    metrikaGoals: true,
    metrikaId: Boolean(process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID),
    metrikaLayout: true,
    yandexForm: isConfiguredUrl(process.env.YANDEX_FORM_URL),
  };
  const gigachatConfigured = Boolean(
    env.authKeyPresent && env.modelPresent && ca.parsed && agent.customAgent,
  );
  const ok = Boolean(
    gigachatConfigured &&
    integrations.metrikaId &&
    integrations.metrikaLayout &&
    integrations.metrikaGoals &&
    integrations.yandexForm,
  );

  return NextResponse.json(
    {
      ok,
      service: "cardfix-ai",
      checks: {
        gigachatConfigured,
        metrikaConfigured: integrations.metrikaId,
        yandexFormConfigured: integrations.yandexForm,
      },
      integrations,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

function isConfiguredUrl(value: string | undefined) {
  if (!value) return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}
