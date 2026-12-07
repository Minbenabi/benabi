import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { LANGS } from "@/lib/i18n";
import { systemPrompt } from "@/lib/benabi/prompt";
import { allow } from "@/lib/benabi/rate-limit";

/**
 * Benabi avatar chat — streams a short answer from Claude.
 *
 * PAID SERVICE: nothing is sent to the Claude API unless BENABI_CHAT_ENABLED="true"
 * and an Anthropic credential (ANTHROPIC_API_KEY) is configured. The founder enables
 * this after setting up billing and a spend limit in the Claude Console.
 * See docs/BENABI_AVATAR.md.
 */
const MODEL = "claude-opus-5-5";

const Body = z.object({
  lang: z.enum(LANGS),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(1000) }))
    .min(1)
    .max(12)
    .refine((m) => m[0].role === "user" && m[m.length - 1].role === "user", "conversation must start and end with the visitor"),
});

const json = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(req: Request) {
  if (process.env.BENABI_CHAT_ENABLED !== "true") return json(503, "disabled");

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return json(400, "invalid");
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (!allow(ip)) return json(429, "busy");

  const client = new Anthropic();
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const s = client.beta.messages.stream({
          model: MODEL,
          max_tokens: 4000,
          // Short, friendly answers: low effort keeps latency and cost down.
          output_config: { effort: "low" },
          // If a safety classifier declines, the API retries on Anthropic's recommended fallback model.
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          system: systemPrompt(body.lang),
          messages: body.messages,
        });
        for await (const event of s) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await s.finalMessage();
        if (final.stop_reason === "refusal") controller.enqueue(encoder.encode("\u0000REFUSAL"));
      } catch (error) {
        if (error instanceof Anthropic.RateLimitError) {
          controller.enqueue(encoder.encode("\u0000BUSY"));
        } else {
          if (error instanceof Anthropic.APIError) console.error("chat: API error", error.status, error.message);
          else console.error("chat: stream failed", error);
          controller.enqueue(encoder.encode("\u0000ERROR"));
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}
