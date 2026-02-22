import { NextResponse } from "next/server";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const required = [
    "firstName",
    "dateOfBirth",
    "age",
    "ageRange",
    "whatsappNumber",
    "email",
    "isMum",
    "confidenceLevel",
    "confidenceDrainers",
    "energyLevel",
    "exerciseHabits",
    "timeAvailablePerWeek",
    "confidenceOutcome",
    "coachingBefore",
    "biologicalSex",
    "heightCm",
    "bodyWeightKg",
    "bigGoals",
    "goalTimeline",
    "whyImportant",
    "stressLevel",
    "currentDiet",
    "foodAllergies",
    "physicalConditions",
    "readiness",
    "termsAccepted",
  ];

  const missing = required.filter((k) => body[k] === undefined || body[k] === null || body[k] === "");
  if (missing.length) {
    return NextResponse.json(
      { error: "Some required answers are missing. Please review and try again." },
      { status: 400 },
    );
  }

  if (body.termsAccepted !== true) {
    return NextResponse.json(
      { error: "Please accept the Terms & Conditions to submit." },
      { status: 400 },
    );
  }

  const webhookUrl = process.env.INTAKE_WEBHOOK_URL;
  if (!webhookUrl) {
    return NextResponse.json({ error: "Server setup is incomplete. Please try again later." }, { status: 500 });
  }

  const payload = {
    source: "rafa_confidence_reset_assessment",
    timestamp: new Date().toISOString(),
    ...body,
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const upstream = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: "We couldn't submit right now. Please try again in a moment." },
        { status: 502 },
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Connection issue while sending your assessment. Please try again." },
      { status: 504 },
    );
  } finally {
    clearTimeout(timeout);
  }
}
