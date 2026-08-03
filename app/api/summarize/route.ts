import { NextResponse } from "next/server";

// Local, no-key daily summarizer. It extracts meaningful categories instead of repeating the transcript.
export async function POST(request: Request) {
  const body = await request.json();
  const messages = Array.isArray(body.messages) ? body.messages.filter((m: unknown): m is string => typeof m === "string") : typeof body.text === "string" ? [body.text] : [];
  if (!messages.length) return NextResponse.json({ summary: "No check-in details have been recorded yet." });
  const text = messages.join(" ").replace(/\s+/g, " ").trim();
  const lower = text.toLowerCase();
  const mood = lower.match(/\b(feel(?:ing)?|was|am|i'm|im)\s+(good|great|happy|cheerful|sad|lonely|okay|ok|tired|worried|anxious|bad|well)\b/);
  const concerns = ["pain", "hurt", "dizzy", "dizziness", "knee", "headache", "chest", "breath", "tightness", "sick", "unwell"].filter(word => lower.includes(word));
  const activitySentences = text.split(/(?<=[.!?])\s+|,\s+(?=I\s)/i).filter((sentence: string) => /\b(woke|wake|saw|went|got|received|ate|drank|slept|watched|called|visited|weather|walk|took|took my|made|enjoyed)\b/i.test(sentence));
  const details: string[] = Array.from(new Set(activitySentences.map((sentence: string) => sentence.trim().replace(/[.!?]+$/, "").replace(/^i\s+/i, "Trisha ")))).slice(0, 4) as string[];
  const bullets = [
    mood ? `Mood: ${mood[2]}.` : "Mood was not clearly reported.",
    ...details.slice(0, 3).map(detail => detail.length > 100 ? `${detail.slice(0, 97)}...` : detail),
    concerns.length ? `Health topic to watch: ${concerns.slice(0, 3).join(", ")}.` : "No health concerns mentioned.",
  ].slice(0, 5);
  return NextResponse.json({ summary: `Trisha had ${messages.length} check-in${messages.length === 1 ? "" : "s"} today.\n${bullets.map(item => `• ${item}`).join("\n")}` });
}
