import { NextResponse } from "next/server";
import { getSafeGigaChatError, requestGigaChatImage } from "@/lib/gigachat-client";
import { guardApiRequest } from "@/lib/api-guard";

export const maxDuration = 120;
export const dynamic = "force-dynamic";

type SlideRequest = {
  badge?: unknown;
  hasProductImage?: unknown;
  headline?: unknown;
  index?: unknown;
  productName?: unknown;
  role?: unknown;
  subheadline?: unknown;
  visualDirection?: unknown;
};

function safeText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export async function POST(request: Request) {
  const blocked = guardApiRequest(request, {
    limit: 18,
    maxBodyBytes: 8 * 1024,
    namespace: "render-slide",
    windowMs: 10 * 60 * 1000,
  });
  if (blocked) return blocked;

  try {
    const body = (await request.json()) as SlideRequest;
    const productName = safeText(body.productName, 180);
    const visualDirection = safeText(body.visualDirection, 500);
    const role = safeText(body.role, 80);
    const hasProductImage = body.hasProductImage === true;
    const index = typeof body.index === "number" ? Math.max(0, Math.min(9, body.index)) : 0;

    if (!productName || !visualDirection) {
      return NextResponse.json({ error: "Недостаточно данных для фотослайда" }, { status: 400 });
    }

    const sceneStyles = [
      "hero shot, premium advertising light, strong depth, tactile materials",
      "natural lifestyle scene, soft daylight, lived-in but immaculate environment",
      "macro product detail, shallow depth of field, high-end commercial lighting",
      "dynamic use-case scene, cinematic light, believable motion and atmosphere",
      "editorial final frame, premium catalog photography, refined color grading",
    ];
    const productInstruction = hasProductImage
      ? "Не рисуй сам товар. Создай правдоподобную пустую сцену и чистую поверхность для последующего размещения настоящего товара в нижней центральной части кадра."
      : `Главный объект кадра — реалистичный товар «${productName}». Не добавляй неподтвержденные надписи, маркировки или логотипы на товар.`;
    const prompt = [
      "Создай один вертикальный рекламный кадр для карточки российского маркетплейса. Композиция должна безопасно обрезаться из квадрата в 3:4: главный объект держи в центральных 70% кадра.",
      productInstruction,
      `Роль кадра: ${role || "презентация товара"}.`,
      `Арт-направление: ${visualDirection}.`,
      `Визуальный стиль: ${sceneStyles[index % sceneStyles.length]}.`,
      "Фотореализм, естественные материалы, физически правдоподобные тени и отражения, детализация профессиональной предметной съёмки.",
      "Оставь спокойное тёмное или нейтральное пространство в верхней левой трети под заголовок, но сам заголовок не рисуй.",
      "Никакого текста, букв, цифр, ценников, логотипов, рамок, интерфейсов, коллажей и водяных знаков внутри изображения.",
    ].join(" ");

    const image = await requestGigaChatImage(prompt);
    return new NextResponse(new Uint8Array(image), {
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "image/jpeg",
        "X-CardFix-Image-Provider": "GigaChat text2image",
      },
    });
  } catch (error) {
    const safeError = getSafeGigaChatError(error);
    console.error("render-slide failed", safeError);
    return NextResponse.json(
      { error: "Фотослайд не создался. Попробуйте ещё раз.", type: safeError.type },
      { status: safeError.statusCode && safeError.statusCode >= 400 ? safeError.statusCode : 502 },
    );
  }
}
