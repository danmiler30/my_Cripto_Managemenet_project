import type { AiCoinPayload, AiRecommendation } from "../types/coin";

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

export async function requestAiRecommendation(
  payload: AiCoinPayload,
  apiKey: string,
): Promise<AiRecommendation> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4.1-mini",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You are a crypto analyst. Return ONLY JSON with keys: decision, reason. decision must be BUY or DO_NOT_BUY.",
        },
        {
          role: "user",
          content: `Analyze this coin data and decide if the user should buy it now:\n${JSON.stringify(payload, null, 2)}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to get AI recommendation");
  }

  const data = (await response.json()) as ChatCompletionResponse;
  const content = data.choices?.[0]?.message?.content?.trim();

  if (!content) {
    throw new Error("AI response was empty");
  }

  // We request strict JSON. If a model wraps it in extra text, we recover the first JSON object.
  const jsonText = content.startsWith("{")
    ? content
    : content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1);

  const parsed = JSON.parse(jsonText) as Partial<AiRecommendation>;
  const decision = parsed.decision === "BUY" ? "BUY" : "DO_NOT_BUY";
  const reason = typeof parsed.reason === "string" ? parsed.reason : "No explanation was returned.";

  return {
    decision,
    reason,
  };
}
