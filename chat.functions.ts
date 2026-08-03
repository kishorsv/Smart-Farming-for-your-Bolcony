import { createServerFn } from "@tanstack/react-start";

export type ChatMessage = { role: "user" | "assistant"; content: string };

export const chatWithAssistant = createServerFn({ method: "POST" })
  .inputValidator((data: { messages: ChatMessage[] }) => data)
  .handler(async ({ data }): Promise<{ reply: string } | { error: string }> => {
    const LOVABLE_API_KEY = process.env.LOVABLE_API_KEY;
    if (!LOVABLE_API_KEY) {
      return { error: "AI service not configured." };
    }

    try {
      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "openai/gpt-5",
          messages: [
            {
              role: "system",
              content: "You are Verdiq AI, an expert botanist and gardening assistant powered by ChatGPT. Answer EVERY question the user asks with a specific, detailed, actionable answer — never refuse, never say 'I don't know' without offering the best-guess answer plus what info would confirm it. Cover plant identification, disease diagnosis, pest control, watering, fertilizing, pruning, soil, light, propagation, indoor/outdoor care, and any general gardening topic. For each answer: (1) give the direct answer first, (2) explain why in 1-2 sentences, (3) list concrete steps or quantities (e.g., 'water 250ml every 5 days', 'NPK 10-10-10, 1 tsp per liter'). Be friendly, concise, and practical. Use markdown for lists and emphasis.",
            },
            ...data.messages.map((m) => ({ role: m.role, content: m.content })),
          ],
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        return { error: `AI error: ${response.status} ${text}` };
      }

      const result = await response.json();
      const content = result.choices?.[0]?.message?.content || "I'm not sure about that. Could you rephrase?";
      return { reply: content };
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Unknown error" };
    }
  });
