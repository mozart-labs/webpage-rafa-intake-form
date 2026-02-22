# webpage-rafa-intake-form

Confidence Reset Assessment intake form for Rafa Online Coaching.

## Highlights
- Next.js + TypeScript + Tailwind
- Warm, empathetic multi-step assessment flow
- Server-side webhook forwarding only via `/api/intake`
- No client-side webhook secret exposure
- Payload includes:
  - `source: "rafa_confidence_reset_assessment"`
  - `timestamp` (ISO)
  - form fields
  - optional `utm`

## Form flow
1. Welcome
2. First name
3. Age range
4. WhatsApp (+353 E.164 validation)
5. Email
6. Mum status
7. Confidence level
8. Confidence drainers (up to 3)
9. Energy (1–10)
10. Exercise habits
11. Time available
12. Confidence outcome
13. Coaching history
14. What held you back? (optional)
15. Readiness (1–5)
16. Terms checkbox
17. Submit + success confirmation

## Local run
```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`

## Environment
Create `.env.local`:

```bash
INTAKE_WEBHOOK_URL=https://YOUR_N8N_DOMAIN/webhook/YOUR_PATH
NODE_ENV=development
```

## API contract
Endpoint: `POST /api/intake`

The endpoint validates required fields, then forwards to `INTAKE_WEBHOOK_URL`.

## Docs included
- `docs/inputs/rafa_business_context.md`
- `docs/inputs/WEB_INTAKE_FORM_RUNBOOK_v1.md`
- `docs/RAFA_INTAKE_SETUP_SANITIZED.md`

## Notes
- Do not put secrets in client code
- Do not use `NEXT_PUBLIC_` for intake webhook URL
