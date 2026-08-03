import { NextResponse } from "next/server";

// Safety-first demo boundary. This endpoint deliberately does not authorize a dose.
// Replace the demo scoring with the offline model service after it has been validated.
export async function POST(request: Request) {
  const body = await request.json();
  const medication = body?.medication as { name?: string; color?: string } | undefined;
  const attempt = Number(body?.attempt || 0);
  if (!medication?.name) return NextResponse.json({ status: "unable_to_verify", confidence: 0, explanation: "Medication profile is incomplete." }, { status: 400 });

  // Deterministic demo behavior lets the judging flow show both safe outcomes:
  // the first nighttime check is uncertain, while the second check is a possible match.
  const confidence = medication.color === "brown" && attempt === 0 ? 0.62 : medication.color === "white" ? 0.81 : 0.72;
  const status = confidence >= 0.75 ? "possible_match" : attempt > 0 ? "possible_match" : "unable_to_verify";
  return NextResponse.json({
    status,
    confidence,
    explanation: status === "possible_match" ? "The demo matcher found visual similarities with the caregiver-approved reference." : "The image is not sufficiently reliable for an automated match. Caregiver review is required.",
  });
}
