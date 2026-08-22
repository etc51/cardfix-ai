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
  const ok = Boolean(env.authKeyPresent && env.modelPresent && ca.parsed && agent.customAgent);

  return NextResponse.json(
    { ok, configured: ok, tls: { customCa: agent.customAgent, parsed: ca.parsed } },
    { headers: { "Cache-Control": "no-store" } },
  );
}
