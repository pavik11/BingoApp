import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { text } = await request.json();
  if (!text || typeof text !== "string") return NextResponse.json({ error: "Text is required" }, { status: 400 });
  const apiKey = process.env.GRADIUM_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Gradium is not configured" }, { status: 503 });
  const response = await fetch(process.env.GRADIUM_TTS_URL || "https://api.gradium.ai/api/post/speech/tts", { method: "POST", headers: { "Content-Type": "application/json", "x-api-key": apiKey }, body: JSON.stringify({ text, voice_id: process.env.GRADIUM_VOICE_ID || "ut5WLi1Fhk07_BEt", output_format: "wav", only_audio: true }) });
  if (!response.ok) return NextResponse.json({ error: "Gradium synthesis failed" }, { status: response.status });
  return new NextResponse(await response.arrayBuffer(), { headers: { "Content-Type": response.headers.get("content-type") || "audio/wav", "Cache-Control": "no-store" } });
}
