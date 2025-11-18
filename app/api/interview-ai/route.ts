import { NextResponse } from "next/server"

type Body = {
  text: string
  topic?: string
  level?: string
  currentQuestion?: string | null
  notes?: string
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body
    const { text, topic = "Software Engineering", level = "Junior", currentQuestion = null, notes = "" } = body
    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "Missing 'text'" }, { status: 400 })
    }

    const apiKey = process.env.OPENAI_API_KEY
    const model = process.env.OPENAI_MODEL || "gpt-4o-mini"

    // If an API key is present, try a real LLM call
    if (apiKey) {
      try {
        const prompt = buildPrompt(text, topic, level, currentQuestion, notes)
        const resp = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: "system",
                content:
                  "You are a concise interview coach. Respond with one short follow-up question or guidance (1–2 sentences), tailored to the candidate’s answer, topic, and level. Avoid generic praise and avoid restating the candidate’s words.",
              },
              { role: "user", content: prompt },
            ],
            temperature: 0.7,
          }),
        })

        if (!resp.ok) throw new Error(`LLM call failed: ${resp.status}`)
        const data = await resp.json()
        const content = data?.choices?.[0]?.message?.content?.trim()
        if (content) {
          return NextResponse.json({ reply: content })
        }
      } catch (err) {
        // Fall through to heuristic
        console.warn("LLM call failed, using heuristic:", err)
      }
    }

    // Heuristic fallback
    const reply = heuristicFollowUp(text, topic, level, currentQuestion)
    return NextResponse.json({ reply })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Server error" }, { status: 500 })
  }
}

function buildPrompt(text: string, topic: string, level: string, currentQuestion: string | null, notes: string) {
  return `Candidate level: ${level}\nTopic: ${topic}\nCurrent question: ${currentQuestion ?? "(none)"}\nNotes: ${notes || "(none)"}\n\nCandidate answer:\n${text}\n\nTask: Provide a single short follow-up question or guidance (1–2 sentences) tailored to the candidate’s answer, topic, and level. Avoid fluff.`
}

function heuristicFollowUp(userText: string, topic: string, level: string, currentQ: string | null): string {
  const lower = userText.toLowerCase()
  if (currentQ && (lower.includes("trade-off") || lower.includes("tradeoff") || lower.includes("complex"))) {
    return "Could you detail the specific trade-offs you considered and how you evaluated them?"
  }
  if (lower.includes("team") || lower.includes("collaborat") || lower.includes("stakeholder")) {
    return "What was your role, and how did you handle differing priorities among stakeholders?"
  }
  if (lower.includes("performance") || lower.includes("optimiz") || lower.includes("scal")) {
    return "Which metrics guided your performance decisions, and what constraints shaped your approach?"
  }
  if (topic === "Data Science") {
    return "How did you avoid leakage in validation, and why were those metrics appropriate?"
  }
  if (topic === "Product Management") {
    return "How did you align success metrics across stakeholders, and what trade-offs did you make?"
  }
  if (topic === "UI/UX Design") {
    return "Which accessibility requirements influenced your design choices, and how did you validate them?"
  }
  // Default
  return "Walk me through the key decisions you made and their impact on the outcome."
}