# Web Intake Form — Build & Deployment Runbook v1.0

**Document Purpose:** Single source of truth for building, deploying, and replicating custom intake form web apps that integrate with n8n workflows.

**Target Audience:** Internal team, automation bots (OpenClaw), future self.

**IMPORTANT:** This document contains NO secrets, real URLs, tokens, or personal identifiers. All examples use placeholders.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Data Model & Form Steps](#data-model--form-steps)
5. [Configuration & Secrets](#configuration--secrets)
6. [Local Development](#local-development)
7. [Deployment SOP](#deployment-sop)
8. [Replicate for a New Project](#replicate-for-a-new-project)
9. [Security Hardening](#security-hardening)
10. [Testing Checklist](#testing-checklist)
11. [Troubleshooting](#troubleshooting)
12. [TO CONFIRM](#to-confirm)

---

## Architecture Overview

### High-Level Flow

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐      ┌──────────┐
│   Browser   │─────▶│  Next.js App │─────▶│ /api/intake │─────▶│ n8n Hook │
│  (Client)   │      │   (Server)   │      │   (Route)   │      │ Workflow │
└─────────────┘      └──────────────┘      └─────────────┘      └──────────┘
      │                                            │
      ▼                                            ▼
  Multi-step                                  Validation
  Wizard Form                                 + Forward
  (24 steps)                                  Payload
```

### Components

- **Client-Side:**
  - Multi-step wizard (React Context + useReducer for state)
  - Per-step validation using Zod schemas
  - Form submission with timeout handling (20s)
  - Progress indicator and error banners

- **Server-Side:**
  - Next.js API route (`/api/intake`)
  - Required field validation
  - Clean payload construction
  - Forwards to n8n webhook with 15s timeout
  - Error handling (4xx, 5xx, network, timeout)

- **Integration:**
  - n8n webhook receives JSON payload
  - Payload includes all form fields + `submittedAt` timestamp (ISO 8601)

### Key Features

- **Type-Safe:** Full TypeScript coverage with strict mode
- **Validated:** Zod schemas for runtime validation (client + server)
- **Mobile-Friendly:** Responsive design, touch-optimized inputs, prevents iOS zoom
- **Error Resilient:** Timeout protection, graceful error messages, retry guidance
- **Wizard UX:** 24-step flow with progress bar, section badges, step validation

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Framework** | Next.js (App Router) | 16.1.6 |
| **UI Library** | React | 19.2.3 |
| **Language** | TypeScript | 5.x |
| **Styling** | Tailwind CSS | 4.x |
| **Validation** | Zod | 4.3.6 |
| **Deployment** | Docker (recommended) | n/a |

### Dependencies

```json
{
  "dependencies": {
    "next": "16.1.6",
    "react": "19.2.3",
    "react-dom": "19.2.3",
    "zod": "^4.3.6"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "eslint-config-next": "16.1.6",
    "tailwindcss": "^4",
    "typescript": "^5"
  }
}
```

---

## Project Structure

```
webpage-mozart-intake-form/
├── .env.local                     # Environment variables (gitignored)
├── .gitignore                     # Standard Next.js gitignore
├── package.json                   # Dependencies and scripts
├── tsconfig.json                  # TypeScript config
├── next.config.ts                 # Next.js config (currently minimal)
├── postcss.config.mjs             # PostCSS for Tailwind
├── eslint.config.mjs              # ESLint config
├── README.md                      # Standard Next.js README
│
├── public/                        # Static assets
│   └── assets/                    # Brand assets (logo, images)
│
└── src/
    ├── app/                       # Next.js App Router
    │   ├── layout.tsx             # Root layout
    │   ├── page.tsx               # Home page (renders IntakeFormWizard)
    │   ├── globals.css            # Global styles + Tailwind
    │   ├── success/
    │   │   └── page.tsx           # Success page after submission
    │   └── api/
    │       └── intake/
    │           └── route.ts       # POST /api/intake handler
    │
    ├── components/
    │   ├── form/
    │   │   ├── FormContext.tsx           # React Context for form state
    │   │   ├── IntakeFormWizard.tsx      # Main wizard container
    │   │   ├── FormHeader.tsx            # Logo header
    │   │   ├── FormNavigation.tsx        # Next/Back buttons
    │   │   ├── StepContent.tsx           # Dynamic step renderer
    │   │   └── steps/                    # Individual step components (24 files)
    │   │       ├── WelcomeStep.tsx
    │   │       ├── NameStep.tsx
    │   │       ├── EmailStep.tsx
    │   │       ├── WhatsAppStep.tsx
    │   │       └── ...                   # (20 more step components)
    │   └── ui/                           # Reusable UI components
    │       ├── Button.tsx
    │       ├── Input.tsx
    │       ├── Textarea.tsx
    │       ├── Select.tsx
    │       ├── RadioGroup.tsx
    │       ├── Checkbox.tsx
    │       └── ProgressBar.tsx
    │
    ├── lib/
    │   ├── validation.ts                 # Zod schemas + validation helpers
    │   └── submit-form.ts                # Client-side form submission logic
    │
    └── types/
        └── intake-form.ts                # TypeScript interfaces + form steps definition
```

---

## Data Model & Form Steps

### Interface: `IntakeFormData`

Defined in `/src/types/intake-form.ts`. All fields are required unless noted.

```typescript
export interface IntakeFormData {
  // Contact Info
  firstName: string;
  lastName: string;
  whatsappNumber: string;        // E.164 format (e.g., +353851234567)
  email: string;

  // Package Selection
  coachingPackage: 'BUILT' | 'ELITE';

  // Personal Info
  biologicalSex: 'male' | 'female';
  dateOfBirth: string;            // ISO date (YYYY-MM-DD)
  age: number;                    // 18–99
  heightCm: number;               // 100–250
  bodyWeightKg: number;           // 30–300

  // Goals
  bigGoals: string;               // min 10 chars
  goalTimeline: string;
  whyImportant: string;           // min 10 chars

  // Activity Level
  activityLevel: 'active' | 'lightly_active' | 'moderately_active'
                | 'very_active' | 'extreme_active';
  currentProgram: string;
  availableDays: string;
  stressLevel: number;            // 0–10

  // Nutrition
  currentDiet: string;
  digestiveIssues: string;
  foodAllergies: string;

  // Health
  physicalConditions: string;
  kitchenComfort: 'not_at_all' | 'a_little' | 'completely';
  smoker: boolean;
  readinessToChange: number;      // 1–5

  // Legal
  termsAccepted: boolean;         // must be true
  signature: string;
}
```

### Form Steps (24 Total)

The form is a multi-step wizard. Step order and fields are defined in `FORM_STEPS` array in `/src/types/intake-form.ts`.

| Step # | ID | Section | Title | Fields |
|--------|-----|---------|-------|--------|
| 0 | welcome | Welcome | Welcome to Mozart Health | (none - intro) |
| 1 | name | Contact Info | What is your name? | firstName, lastName |
| 2 | whatsapp | Contact Info | What is your WhatsApp number? | whatsappNumber |
| 3 | email | Contact Info | What is your email address? | email |
| 4 | coachingPackage | Package Selection | Choose your coaching package | coachingPackage |
| 5 | biologicalSex | Personal Info | What is your biological sex? | biologicalSex |
| 6 | dateOfBirth | Personal Info | What is your date of birth? | dateOfBirth, age |
| 7 | heightWeight | Personal Info | What are your body measurements? | heightCm, bodyWeightKg |
| 8 | bigGoals | Goals | BIG goals while working together? | bigGoals |
| 9 | goalTimeline | Goals | When would you like to achieve these goals? | goalTimeline |
| 10 | whyImportant | Goals | Why is that important to you? | whyImportant |
| 11 | activityLevel | Activity Level | What is your current activity level? | activityLevel |
| 12 | currentProgram | Activity Level | Describe your current workout routine | currentProgram |
| 13 | availableDays | Activity Level | How many days per week can you train? | availableDays |
| 14 | stressLevel | Activity Level | What is your stress level? | stressLevel |
| 15 | currentDiet | Nutrition | Describe your current diet | currentDiet |
| 16 | digestiveIssues | Nutrition | Do you have any digestive issues? | digestiveIssues |
| 17 | foodAllergies | Nutrition | Do you have any food allergies? | foodAllergies |
| 18 | physicalConditions | Health | Do you have any physical conditions? | physicalConditions |
| 19 | kitchenComfort | Health | How comfortable are you in the kitchen? | kitchenComfort |
| 20 | smoker | Health | Are you a smoker? | smoker |
| 21 | readinessToChange | Health | How ready are you to change? | readinessToChange |
| 22 | termsAccepted | Legal | Terms & Conditions | termsAccepted |
| 23 | signature | Legal | Please sign to confirm | signature |

**Note:** The `age` field is auto-calculated from `dateOfBirth` in the UI but included in the submission payload.

---

## Configuration & Secrets

### Required Environment Variables

**File:** `.env.local` (gitignored, server-side only)

| Variable | Required | Description | Example Placeholder |
|----------|----------|-------------|---------------------|
| `N8N_WEBHOOK_URL` | **YES** | Full URL to n8n webhook endpoint | `https://YOUR_N8N_DOMAIN/webhook/YOUR_WEBHOOK_PATH` |
| `NODE_ENV` | No | Environment mode (auto-set by Next.js) | `development` or `production` |

### Example `.env.local`

```bash
# Server-side only (not exposed to browser)
N8N_WEBHOOK_URL=https://YOUR_N8N_DOMAIN/webhook/YOUR_WEBHOOK_PATH

# Optional: for development
NODE_ENV=development
```

**CRITICAL:**
- Never commit `.env.local` to git (it's in `.gitignore`).
- `N8N_WEBHOOK_URL` is read server-side only in `/src/app/api/intake/route.ts`.
- If missing, API returns `500 Server configuration error`.

---

## Local Development

### Prerequisites

- Node.js 20+ (LTS recommended)
- npm, yarn, pnpm, or bun

### Setup

1. **Clone or duplicate the repository**

```bash
# If starting fresh, duplicate the project folder
cp -r webpage-mozart-intake-form webpage-NEW_PROJECT_NAME
cd webpage-NEW_PROJECT_NAME
```

2. **Install dependencies**

```bash
npm install
# or
yarn install
```

3. **Create `.env.local`**

```bash
# Copy example or create manually
echo 'N8N_WEBHOOK_URL=https://YOUR_N8N_DOMAIN/webhook/YOUR_WEBHOOK_PATH' > .env.local
echo 'NODE_ENV=development' >> .env.local
```

4. **Run development server**

```bash
npm run dev
```

5. **Open browser**

Navigate to `http://localhost:3000`

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (hot reload enabled) |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server (must run `build` first) |
| `npm run lint` | Run ESLint |

### Development Workflow

- **Hot Reload:** Changes to `.tsx`, `.ts`, `.css` files auto-reload in browser.
- **Console Logging:** In dev mode, payloads are logged to browser console and server logs.
- **Type Checking:** TypeScript errors appear in terminal and browser.
- **Validation Testing:** Use browser console to inspect form state and errors.

---

## Deployment SOP

### Option A: Docker Deployment (Recommended)

**Why Docker:** Consistent environment, easy rollback, portable, works with orchestration (Docker Swarm, Kubernetes).

#### Step 1: Create Dockerfile

**File:** `Dockerfile` (in project root)

```dockerfile
# ─── Build Stage ─────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production --ignore-scripts

# Copy source
COPY . .

# Build Next.js app
RUN npm run build

# ─── Production Stage ────────────────────────────────────────────────────────
FROM node:20-alpine AS runner

WORKDIR /app

# Set production environment
ENV NODE_ENV=production

# Copy built app from builder
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start app
CMD ["node", "server.js"]
```

**Important:** Next.js 16+ requires `output: 'standalone'` in `next.config.ts` for Docker. Update config:

```typescript
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',  // Required for Docker
};

export default nextConfig;
```

#### Step 2: Create `.dockerignore`

**File:** `.dockerignore`

```
node_modules
.next
.git
.claude
.cursor
*.log
.env.local
README.md
```

#### Step 3: Build Docker Image

```bash
docker build -t intake-form:latest .
```

#### Step 4: Run Container

```bash
docker run -d \
  --name intake-form \
  -p 3000:3000 \
  -e N8N_WEBHOOK_URL="https://YOUR_N8N_DOMAIN/webhook/YOUR_WEBHOOK_PATH" \
  --restart unless-stopped \
  intake-form:latest
```

#### Step 5: Verify

```bash
# Check logs
docker logs -f intake-form

# Test endpoint
curl http://localhost:3000
```

#### Docker Compose (Optional)

**File:** `docker-compose.yml`

```yaml
version: '3.8'

services:
  intake-form:
    build: .
    image: intake-form:latest
    container_name: intake-form
    ports:
      - "3000:3000"
    environment:
      - N8N_WEBHOOK_URL=https://YOUR_N8N_DOMAIN/webhook/YOUR_WEBHOOK_PATH
      - NODE_ENV=production
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "node", "-e", "require('http').get('http://localhost:3000', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 10s
```

Run with:

```bash
docker-compose up -d
```

---

### Option B: Non-Docker Node Deployment

**Use Case:** VPS, bare metal, or PaaS (Vercel, Netlify, Railway, etc.)

#### Prerequisites

- Node.js 20+ installed on server
- Process manager (PM2, systemd, etc.)
- Reverse proxy (Nginx, Traefik, Caddy) for SSL/domain mapping

#### Deployment Steps

1. **Transfer files to server**

```bash
# Using rsync
rsync -avz --exclude 'node_modules' --exclude '.next' \
  ./webpage-mozart-intake-form/ user@YOUR_SERVER_IP:/var/www/intake-form/
```

2. **SSH into server and install dependencies**

```bash
ssh user@YOUR_SERVER_IP
cd /var/www/intake-form
npm ci --only=production
```

3. **Create `.env.local` on server**

```bash
echo 'N8N_WEBHOOK_URL=https://YOUR_N8N_DOMAIN/webhook/YOUR_WEBHOOK_PATH' > .env.local
echo 'NODE_ENV=production' >> .env.local
```

4. **Build the app**

```bash
npm run build
```

5. **Start with PM2**

```bash
# Install PM2 globally if not already
npm install -g pm2

# Start app
pm2 start npm --name "intake-form" -- start

# Save PM2 config
pm2 save

# Setup PM2 startup script
pm2 startup
```

6. **Configure reverse proxy (Nginx example)**

```nginx
server {
    listen 80;
    server_name YOUR_DOMAIN;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Then enable SSL with Certbot:

```bash
sudo certbot --nginx -d YOUR_DOMAIN
```

---

### Option C: Platform-as-a-Service (Vercel, Netlify, Railway)

**Vercel (Recommended for Next.js):**

1. Push code to GitHub/GitLab
2. Import repo in Vercel dashboard
3. Add environment variable `N8N_WEBHOOK_URL` in project settings
4. Deploy (auto-builds on every push to main)

**Advantages:**
- Zero server management
- Auto-SSL, CDN, global edge network
- Preview deployments for branches
- Free tier available

---

## Replicate for a New Project

**Use Case:** Creating a similar intake form for a different client (e.g., Rafa's coaching intake).

### Step-by-Step Replication Guide

#### 1. Duplicate the Repository

```bash
# Create a copy
cp -r webpage-mozart-intake-form webpage-rafa-intake-form
cd webpage-rafa-intake-form

# Reinitialize git (optional)
rm -rf .git
git init
git add .
git commit -m "Initial commit - Rafa intake form"
```

#### 2. Update Project Metadata

**File:** `package.json`

```json
{
  "name": "webpage-rafa-intake-form",   // Change this
  "version": "0.1.0",
  "private": true,
  // ... rest stays the same
}
```

#### 3. Update Branding & Copy

**Files to Update:**

| File | What to Change |
|------|---------------|
| `/src/app/layout.tsx` | Page title, metadata |
| `/src/app/globals.css` | Brand colors (CSS variables) |
| `/src/components/form/steps/WelcomeStep.tsx` | Welcome message, coach name |
| `/src/app/success/page.tsx` | Success message, coach signature |
| `/public/assets/` | Replace logo images |

**Example: Update Welcome Message**

**File:** `/src/components/form/steps/WelcomeStep.tsx`

```tsx
// Before
title: 'Welcome to Mozart Health',

// After
title: 'Welcome to Rafa Online Coaching',
```

**Example: Update Brand Colors**

**File:** `/src/app/globals.css`

```css
/* Before */
--color-mozart-blue: #034ad9;

/* After */
--color-rafa-blue: #1e40af;  /* Use Rafa's brand color */
```

Update all references from `mozart-blue` to `rafa-blue` across components.

#### 4. Modify Form Fields (If Needed)

**Scenario:** Rafa needs different questions.

##### Adding a New Field

**Step 1:** Update the interface

**File:** `/src/types/intake-form.ts`

```typescript
export interface IntakeFormData {
  // ... existing fields
  preferredTrainingTime: string;  // NEW FIELD
}
```

**Step 2:** Add validation

**File:** `/src/lib/validation.ts`

```typescript
const intakeFormObjectSchema = z.object({
  // ... existing fields
  preferredTrainingTime: z.string().min(1, 'Please specify your preferred time'),
});
```

**Step 3:** Add to form steps

**File:** `/src/types/intake-form.ts`

```typescript
export const FORM_STEPS: FormStep[] = [
  // ... existing steps
  {
    id: 'preferredTrainingTime',
    section: 'Activity Level',
    title: 'What time do you prefer to train?',
    fields: ['preferredTrainingTime'],
  },
];
```

**Step 4:** Create step component

**File:** `/src/components/form/steps/PreferredTrainingTimeStep.tsx`

```tsx
'use client';

import Input from '@/components/ui/Input';
import { useFormContext } from '@/components/form/FormContext';

export default function PreferredTrainingTimeStep() {
  const { data, errors, setField } = useFormContext();

  return (
    <Input
      label="Preferred training time"
      required
      type="text"
      placeholder="e.g., 6-8 AM"
      value={(data.preferredTrainingTime as string) ?? ''}
      onChange={(e) => setField('preferredTrainingTime', e.target.value)}
      error={errors.preferredTrainingTime}
      autoFocus
    />
  );
}
```

**Step 5:** Register step in `StepContent.tsx`

**File:** `/src/components/form/StepContent.tsx`

Add import and case:

```tsx
import PreferredTrainingTimeStep from './steps/PreferredTrainingTimeStep';

// Inside switch statement
case 'preferredTrainingTime':
  return <PreferredTrainingTimeStep />;
```

**Step 6:** Update API route to include new field

**File:** `/src/app/api/intake/route.ts`

Add to `REQUIRED_FIELDS` array and payload construction:

```typescript
const REQUIRED_FIELDS = [
  // ... existing fields
  'preferredTrainingTime',
] as const;

const payload = {
  // ... existing fields
  preferredTrainingTime: body.preferredTrainingTime,
  submittedAt: new Date().toISOString(),
};
```

##### Removing a Field

1. Remove from `IntakeFormData` interface
2. Remove validation schema entry
3. Remove from `FORM_STEPS` array (or remove entire step if it's the only field)
4. Delete step component file
5. Remove from `StepContent.tsx` switch
6. Remove from API route `REQUIRED_FIELDS` and payload

**IMPORTANT:** Coordinate with n8n workflow owner to ensure downstream compatibility.

#### 5. Update n8n Webhook URL

**File:** `.env.local`

```bash
# Before
N8N_WEBHOOK_URL=https://YOUR_N8N_DOMAIN/webhook/intake-submission

# After
N8N_WEBHOOK_URL=https://YOUR_N8N_DOMAIN/webhook/rafa-intake-submission
```

Create corresponding webhook in n8n for Rafa's workflow.

#### 6. Test Thoroughly

Run through [Testing Checklist](#testing-checklist) before deploying.

---

## Security Hardening

**Current State:** The webhook endpoint is publicly accessible. Anyone with the URL can POST data.

### Recommended Hardening Methods

#### Method 1: Shared Secret Header (Easiest)

**Implementation:**

1. **Generate a secret**

```bash
openssl rand -base64 32
# Example output: YOUR_SECRET_HERE
```

2. **Store in `.env.local`**

```bash
N8N_WEBHOOK_URL=https://YOUR_N8N_DOMAIN/webhook/YOUR_WEBHOOK_PATH
INTAKE_WEBHOOK_SECRET=YOUR_SECRET_HERE
```

3. **Update API route to send secret**

**File:** `/src/app/api/intake/route.ts`

```typescript
const res = await fetch(webhookUrl, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Intake-Secret': process.env.INTAKE_WEBHOOK_SECRET ?? '',  // ADD THIS
  },
  body: JSON.stringify(payload),
  signal: controller.signal,
});
```

4. **Configure n8n webhook to validate header**

In n8n workflow:
- Webhook node → Authentication: Header Auth
- Header Name: `X-Intake-Secret`
- Header Value: `YOUR_SECRET_HERE`

If header doesn't match, n8n returns 401 Unauthorized.

---

#### Method 2: HMAC Signature (More Secure)

**Implementation:**

1. **Generate signing key**

```bash
openssl rand -hex 32
# Store in .env.local as INTAKE_SIGNING_KEY
```

2. **Sign payload in API route**

**File:** `/src/app/api/intake/route.ts`

```typescript
import { createHmac } from 'crypto';

// Before fetch
const signingKey = process.env.INTAKE_SIGNING_KEY;
const payloadString = JSON.stringify(payload);
const signature = createHmac('sha256', signingKey)
  .update(payloadString)
  .digest('hex');

const res = await fetch(webhookUrl, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Intake-Signature': signature,
  },
  body: payloadString,
  signal: controller.signal,
});
```

3. **Verify signature in n8n**

Use n8n Code node before processing:

```javascript
// n8n Code node (JavaScript)
const crypto = require('crypto');

const receivedSig = $request.headers['x-intake-signature'];
const signingKey = 'YOUR_SIGNING_KEY_HERE';  // Store in n8n credentials
const bodyString = JSON.stringify($request.body);

const expectedSig = crypto
  .createHmac('sha256', signingKey)
  .update(bodyString)
  .digest('hex');

if (receivedSig !== expectedSig) {
  throw new Error('Invalid signature');
}

return $request.body;
```

---

#### Method 3: Rate Limiting (Defense in Depth)

**Purpose:** Prevent abuse/spam even if secret is compromised.

**Implementation:**

Use middleware or edge function to rate-limit requests by IP.

**Example with `next-rate-limit` package:**

```bash
npm install next-rate-limit
```

**File:** `/src/app/api/intake/route.ts`

```typescript
import rateLimit from 'next-rate-limit';

const limiter = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500,
});

export async function POST(request: Request) {
  // Rate limit
  try {
    await limiter.check(request, 5, 'INTAKE_FORM'); // 5 requests per minute
  } catch {
    return NextResponse.json(
      { error: 'Rate limit exceeded' },
      { status: 429 }
    );
  }

  // ... rest of handler
}
```

---

### Recommended Security Stack

For production, use **all three** methods:
1. Shared secret header (stops casual scrapers)
2. HMAC signature (cryptographic integrity)
3. Rate limiting (prevents abuse)

---

## Testing Checklist

### Local Manual Testing

- [ ] **Start dev server:** `npm run dev` runs without errors
- [ ] **Open form:** Navigate to `http://localhost:3000`, welcome screen loads
- [ ] **Step navigation:** Click "Start" progresses to step 1
- [ ] **Validation:** Leave field blank, click Next → error message appears
- [ ] **Fill valid data:** Enter valid data, click Next → progresses to step 2
- [ ] **Back button:** Click Back → returns to previous step with data preserved
- [ ] **Progress bar:** Progress indicator updates correctly (Step X of 23)
- [ ] **All steps:** Complete all 24 steps (welcome + 23 questions)
- [ ] **Final submit:** On last step, click Submit → see loading state
- [ ] **Success page:** Redirects to `/success` with confirmation message
- [ ] **Form reset:** Click "Start new submission" → returns to step 0, form cleared

### Payload Validation Testing

#### Test 1: Valid Submission

```bash
curl -X POST http://localhost:3000/api/intake \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com",
    "whatsappNumber": "+353851234567",
    "coachingPackage": "BUILT",
    "biologicalSex": "male",
    "dateOfBirth": "1990-01-01",
    "age": 34,
    "heightCm": 180,
    "bodyWeightKg": 80,
    "bigGoals": "Get stronger and healthier",
    "goalTimeline": "6 months",
    "whyImportant": "To improve my quality of life",
    "activityLevel": "moderately_active",
    "currentProgram": "Running 3x per week",
    "availableDays": "Mon, Wed, Fri evenings",
    "stressLevel": 5,
    "currentDiet": "Balanced meals",
    "digestiveIssues": "None",
    "foodAllergies": "None",
    "physicalConditions": "None",
    "kitchenComfort": "a_little",
    "smoker": false,
    "readinessToChange": 4,
    "termsAccepted": true,
    "signature": "Test User"
  }'
```

**Expected:** `200 OK` with `{"success": true}`

#### Test 2: Missing Required Field

```bash
curl -X POST http://localhost:3000/api/intake \
  -H "Content-Type: application/json" \
  -d '{"firstName": "Test"}'
```

**Expected:** `400 Bad Request` with error listing missing fields

#### Test 3: Invalid JSON

```bash
curl -X POST http://localhost:3000/api/intake \
  -H "Content-Type: application/json" \
  -d 'not valid json'
```

**Expected:** `400 Bad Request` with `{"error": "Invalid JSON body"}`

### n8n Integration Testing

- [ ] **Webhook receives payload:** Check n8n workflow executions, verify payload arrives
- [ ] **All fields present:** Confirm all fields from `IntakeFormData` are in payload
- [ ] **Timestamp included:** `submittedAt` field is ISO 8601 string
- [ ] **Downstream workflow:** Verify workflow processes data correctly (creates Trello card, sends email, etc.)
- [ ] **Error handling:** Temporarily break webhook URL, submit form → see user-friendly error message

### Cross-Browser Testing

- [ ] **Chrome/Edge:** Form works, no console errors
- [ ] **Firefox:** Form works, no console errors
- [ ] **Safari (iOS):** Form works, inputs don't zoom on focus (16px min font size)
- [ ] **Mobile Chrome (Android):** Touch targets are 44px+ (form navigation buttons)

### Production Deployment Testing

After deploying:

- [ ] **Health check:** Visit `https://YOUR_DOMAIN` → form loads
- [ ] **SSL valid:** No certificate warnings
- [ ] **Submit test:** Complete form end-to-end → success page shown
- [ ] **n8n receives data:** Check n8n logs for incoming webhook
- [ ] **Logs clean:** No errors in server logs (`docker logs`, `pm2 logs`, etc.)

---

## Troubleshooting

### Issue: Form submission fails with "Server configuration error"

**Symptom:** API returns 500 error, message: "Server configuration error"

**Cause:** `N8N_WEBHOOK_URL` environment variable is not set.

**Fix:**
1. Check `.env.local` exists in project root
2. Verify `N8N_WEBHOOK_URL=...` is present
3. Restart dev server / rebuild Docker container
4. For Docker: ensure env var is passed with `-e` flag or in `docker-compose.yml`

---

### Issue: Webhook returns 4xx error (400, 401, 404)

**Symptom:** Form submits, but n8n returns 4xx status.

**Possible Causes:**
- **400 Bad Request:** n8n expects different payload structure
- **401 Unauthorized:** Webhook auth header mismatch (if using Method 1 hardening)
- **404 Not Found:** Webhook URL is incorrect

**Fix:**
1. **Test webhook directly:**

```bash
curl -X POST https://YOUR_N8N_DOMAIN/webhook/YOUR_WEBHOOK_PATH \
  -H "Content-Type: application/json" \
  -H "X-Intake-Secret: YOUR_SECRET_HERE" \
  -d '{"test": "payload"}'
```

2. Check n8n webhook configuration:
   - Webhook node is active
   - Path matches `.env.local` URL
   - Authentication settings match
   - Payload structure matches what n8n expects

3. Check server logs for detailed error:

```bash
# Docker
docker logs -f intake-form

# PM2
pm2 logs intake-form
```

---

### Issue: Webhook times out (504 Gateway Timeout)

**Symptom:** Form submits, waits 15-20 seconds, shows "Gateway timeout" error.

**Possible Causes:**
- n8n workflow is slow (complex processing)
- n8n server is down or unreachable
- Network latency

**Fix:**
1. **Increase timeout** (if n8n legitimately needs more time):

**File:** `/src/app/api/intake/route.ts`

```typescript
const timeout = setTimeout(() => controller.abort(), 30_000); // Increase from 15s to 30s
```

**File:** `/src/lib/submit-form.ts`

```typescript
const timeout = setTimeout(() => controller.abort(), 35_000); // Increase from 20s to 35s
```

2. **Test n8n directly:** Use curl to verify webhook responds quickly
3. **Optimize n8n workflow:** Move slow operations (email, Trello card creation) to async nodes that don't block webhook response
4. **Use webhook "Respond Immediately" mode:** In n8n webhook node settings, enable "Respond Immediately" to send 200 OK before processing (requires workflow restructure)

---

### Issue: Form validation passes, but API rejects submission

**Symptom:** Form allows final submit, but API returns "Missing required fields" error.

**Cause:** Mismatch between client-side validation and server-side `REQUIRED_FIELDS`.

**Fix:**
1. **Check API route:**

**File:** `/src/app/api/intake/route.ts`

Ensure all fields in `REQUIRED_FIELDS` array match `IntakeFormData` interface.

2. **Check form steps:**

**File:** `/src/types/intake-form.ts`

Ensure all fields are included in at least one step's `fields` array.

3. **Add logging:**

```typescript
// In /src/app/api/intake/route.ts, after parsing body
console.log('Received fields:', Object.keys(body));
console.log('Missing fields:', missing);
```

---

### Issue: CORS errors in browser console

**Symptom:** Browser shows CORS error when submitting form.

**Cause:** Next.js API route is on different domain/port than frontend (shouldn't happen in standard setup).

**Fix:**
1. **Verify URL:** Form should submit to `/api/intake` (relative path), not `http://...` (absolute)
2. **Check reverse proxy:** If using Nginx/Traefik, ensure API routes are proxied correctly
3. **Add CORS headers (if needed):**

**File:** `/src/app/api/intake/route.ts`

```typescript
export async function POST(request: Request) {
  // ... existing code

  const response = NextResponse.json({ success: true });
  response.headers.set('Access-Control-Allow-Origin', '*'); // Or specific domain
  return response;
}
```

---

### Issue: Build fails with TypeScript errors

**Symptom:** `npm run build` exits with TS errors.

**Cause:** Type mismatches, missing types, strict mode violations.

**Fix:**
1. Run `npm run build` locally and read error messages
2. Common issues:
   - Missing field in interface after adding/removing fields
   - Wrong type (e.g., string instead of number)
   - Missing `as` type assertion in step components

3. **Quick fix (not recommended for production):**

Temporarily disable strict mode in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": false  // Change from true
  }
}
```

Then fix errors properly and re-enable strict mode.

---

### Issue: Blank submission (all fields empty)

**Symptom:** n8n receives payload with all fields set to empty strings or null.

**Cause:**
- Client-side validation bypassed (shouldn't happen with current code)
- User refreshed page during submission
- Browser autofill conflict

**Fix:**
1. **Server-side validation catches this:** API route checks for empty strings:

```typescript
const missing = REQUIRED_FIELDS.filter(
  (field) => body[field] === undefined || body[field] === null || body[field] === '',
);
```

This should return 400 error. If it doesn't, check API route code.

2. **Add n8n validation:** In n8n workflow, add a Filter node to reject empty submissions before processing.

---

### Issue: Mobile inputs cause page zoom (iOS Safari)

**Symptom:** On iPhone, tapping input fields zooms the page.

**Cause:** Input font size is < 16px.

**Fix:**

**File:** `/src/app/globals.css`

Ensure this rule exists:

```css
@supports (-webkit-touch-callout: none) {
  input, select, textarea {
    font-size: max(16px, 1em);
  }
}
```

This is already in the current codebase.

---

### Issue: Docker build fails with "ENOENT: no such file or directory, open '.next/standalone/server.js'"

**Symptom:** Docker build succeeds, but container fails to start.

**Cause:** `output: 'standalone'` not set in `next.config.ts`.

**Fix:**

**File:** `next.config.ts`

```typescript
const nextConfig: NextConfig = {
  output: 'standalone',  // ADD THIS
};
```

Rebuild image:

```bash
docker build -t intake-form:latest .
```

---

## TO CONFIRM

Items that need verification or user input before finalizing:

1. **Custom Logo Path:**
   - Current path: `/public/assets/KIT - IDENTIDADE VISUAL/01 LOGO/PNG/MOZART-LOGO-RGB-02.png`
   - Confirm this is the desired logo for new projects or if it should be parameterized.

2. **Terms & Conditions Content:**
   - Current implementation shows placeholder text in `TermsAndConditionsStep.tsx`
   - Confirm if actual legal text should be injected or linked externally.

3. **Success Page Copy:**
   - Current message: "I'll review your details and get back to you soon. — Mozart"
   - Confirm if this should be customizable per project (e.g., "— Rafa" for Rafa's form).

4. **Health Check Endpoint:**
   - Proposed in Dockerfile: `/api/health`
   - This route doesn't exist yet. Should we create it, or use `/` for health checks?

5. **Error Tracking Integration:**
   - Should we integrate Sentry, LogRocket, or similar for production error monitoring?

6. **Analytics:**
   - Should we add Google Analytics, Plausible, or similar for form completion tracking?

7. **Email Notifications:**
   - Current flow: n8n handles notifications
   - Confirm if there are fallback requirements if n8n is down.

8. **Multi-Language Support:**
   - Current form is English-only.
   - Confirm if i18n (internationalization) is required for future projects.

9. **Accessibility (a11y) Audit:**
   - Current form is keyboard-navigable and uses semantic HTML.
   - Confirm if WCAG 2.1 AA compliance is required (may need ARIA labels, screen reader testing).

10. **Data Retention Policy:**
    - Payload is sent to n8n. Is there a requirement to store submissions in a database as backup?

---

## Document Revision History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 | 2026-02-21 | Initial creation from existing codebase | Claude (Sonnet 4.5) |

---

**End of Document**
