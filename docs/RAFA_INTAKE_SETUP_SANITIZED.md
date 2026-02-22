# RAFA Intake Form — Sanitized Setup Guide

This guide contains no secrets, tokens, domains, or personal identifiers.

## 1) Environment variables
Create `.env.local` in project root:

```bash
INTAKE_WEBHOOK_URL=https://YOUR_N8N_DOMAIN/webhook/YOUR_PATH
NODE_ENV=development
```

> Important: `INTAKE_WEBHOOK_URL` is server-side only and used by `/api/intake`.
> Never expose it with `NEXT_PUBLIC_`.

## 2) Install and run
```bash
npm install
npm run dev
```

Open: `http://localhost:3000`

## 3) Build and production run
```bash
npm run build
npm run start
```

## 4) API behavior
- Client submits to `/api/intake`
- Server validates required fields
- Server forwards payload to `INTAKE_WEBHOOK_URL`
- Payload format:

```json
{
  "source": "rafa_confidence_reset_assessment",
  "timestamp": "ISO_STRING",
  "firstName": "...",
  "ageRange": "...",
  "whatsappNumber": "...",
  "email": "...",
  "isMum": "...",
  "confidenceLevel": "...",
  "confidenceDrainers": ["..."],
  "energyLevel": 1,
  "exerciseHabits": "...",
  "timeAvailablePerWeek": "...",
  "confidenceOutcome": "...",
  "coachingBefore": "...",
  "heldBackReason": "...",
  "readiness": 1,
  "termsAccepted": true,
  "utm": {
    "source": "optional",
    "medium": "optional",
    "campaign": "optional",
    "term": "optional",
    "content": "optional"
  }
}
```

## 5) Curl test (local API)
```bash
curl -X POST http://localhost:3000/api/intake \
  -H "Content-Type: application/json" \
  -d '{
    "firstName":"Ana",
    "ageRange":"31-39",
    "whatsappNumber":"+353851234567",
    "email":"ana@example.com",
    "isMum":"yes",
    "confidenceLevel":"low",
    "confidenceDrainers":["low_energy","no_time"],
    "energyLevel":4,
    "exerciseHabits":"occasionally",
    "timeAvailablePerWeek":"2_3",
    "confidenceOutcome":"all_of_the_above",
    "coachingBefore":"tried_alone",
    "heldBackReason":"I put everyone else first.",
    "readiness":4,
    "termsAccepted":true
  }'
```

Expected response:
```json
{"success":true}
```
