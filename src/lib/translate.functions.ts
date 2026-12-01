import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const translateText = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ text: z.string().min(1).max(4000), to: z.enum(["en", "ar"]) }).parse(d))
  .handler(async ({ data }) => {
    const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    const target = data.to === "ar" ? "Modern Standard Arabic" : "English";
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6.1-sol",
        instructions: `You translate portfolio website copy for an AI & full-stack engineer into ${target}. Keep technical terms, product names and code identifiers as-is. Return only the translation, no quotes or notes.`,
        input: data.text,
      });
      let out = "";
      for await (const ev of stream) {
        if (ev.type === "response.output_text.delta") out += ev.delta;
      }
      return { ok: true as const, text: out.trim() };
    } catch (e) {
      const msg = e instanceof GatewayError ? e.code : "unknown";
      console.error("translate failed", e);
      return { ok: false as const, error: String(msg) };
    }
  });
