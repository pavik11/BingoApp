import { NextResponse } from "next/server";

type ParsedRequest = { task: string; urgency: string; preferred_date: string; short_summary: string };
const fallback = (text: string): ParsedRequest => { const lower = text.toLowerCase(); const task = lower.includes("medicine") || lower.includes("prescription") || lower.includes("pharmacy") ? "Medication Pickup" : lower.includes("grocery") || lower.includes("food") ? "Grocery Help" : lower.includes("ride") || lower.includes("doctor") ? "Ride Assistance" : lower.includes("visit") || lower.includes("company") ? "Friendly Visit" : "Community Assistance"; const urgency = lower.includes("today") || lower.includes("now") || lower.includes("urgent") ? "Today" : "Flexible"; return { task, urgency, preferred_date: urgency === "Today" ? "Today" : "To be arranged", short_summary: text.trim().replace(/[.!?]+$/, ".") }; };

export async function POST(request: Request) {
  const { transcript } = await request.json();
  if (!transcript || typeof transcript !== "string") return NextResponse.json({ error: "Transcript is required" }, { status: 400 });
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ ...fallback(transcript), source: "mock" });
  const schema = { type: "object", additionalProperties: false, properties: { task: { type: "string" }, urgency: { type: "string" }, preferred_date: { type: "string" }, short_summary: { type: "string" } }, required: ["task", "urgency", "preferred_date", "short_summary"] };
  const response = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` }, body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4o-mini", messages: [{ role: "system", content: "Extract a community help request for an elderly user. Return only the requested JSON fields. Do not provide medical advice. Use a friendly concise summary." }, { role: "user", content: transcript }], response_format: { type: "json_schema", json_schema: { name: "community_request", strict: true, schema } } }) });
  if (!response.ok) return NextResponse.json({ ...fallback(transcript), source: "mock" });
  const data = await response.json();
  try { return NextResponse.json({ ...JSON.parse(data.choices[0].message.content), source: "openai" }); } catch { return NextResponse.json({ ...fallback(transcript), source: "mock" }); }
}
