"use client";

import { FormEvent, useMemo, useState } from "react";

type AgeRange = "25-30" | "31-39" | "40-49" | "50-55";
type MumStatus = "yes" | "no" | "prefer_not_to_say";
type ConfidenceLevel =
  | "very_low"
  | "low"
  | "average"
  | "decent";
type ExerciseHabit = "none" | "occasionally" | "1-2x" | "3plus";
type TimeAvailable = "under_2" | "2_3" | "4plus";
type GoalLookLike =
  | "strong_body"
  | "energy"
  | "proud_identity"
  | "all_of_the_above";
type CoachingHistory =
  | "yes_didnt_stick"
  | "yes_stopped"
  | "no_first_time"
  | "tried_alone";

type DrainOption =
  | "body"
  | "low_energy"
  | "lost_identity"
  | "no_time"
  | "consistency"
  | "comparison"
  | "transition";

type FormData = {
  firstName: string;
  ageRange: AgeRange | "";
  whatsappNumber: string;
  email: string;
  isMum: MumStatus | "";
  confidenceLevel: ConfidenceLevel | "";
  confidenceDrainers: DrainOption[];
  energyLevel: number | null;
  exerciseHabits: ExerciseHabit | "";
  timeAvailablePerWeek: TimeAvailable | "";
  confidenceOutcome: GoalLookLike | "";
  coachingBefore: CoachingHistory | "";
  heldBackReason: string;
  readiness: number | null;
  termsAccepted: boolean;
};

const initialData: FormData = {
  firstName: "",
  ageRange: "",
  whatsappNumber: "",
  email: "",
  isMum: "",
  confidenceLevel: "",
  confidenceDrainers: [],
  energyLevel: null,
  exerciseHabits: "",
  timeAvailablePerWeek: "",
  confidenceOutcome: "",
  coachingBefore: "",
  heldBackReason: "",
  readiness: null,
  termsAccepted: false,
};

export default function Home() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(initialData);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const totalSteps = 17;
  const progress = useMemo(() => Math.round((step / (totalSteps - 1)) * 100), [step]);

  const validateCurrentStep = () => {
    if (step === 1 && !data.firstName.trim()) return "Please share your first name so Rafa can greet you properly.";
    if (step === 2 && !data.ageRange) return "Please choose your age range so we can personalize your assessment.";
    if (step === 3) {
      const isValidE164 = /^\+353\d{7,10}$/.test(data.whatsappNumber.trim());
      if (!isValidE164) return "Please enter a valid Irish WhatsApp number in +353 format (example: +353851234567).";
    }
    if (step === 4 && !/^\S+@\S+\.\S+$/.test(data.email.trim())) return "Please enter a valid email address so Rafa can follow up with care.";
    if (step === 5 && !data.isMum) return "Please choose the option that feels right for you.";
    if (step === 6 && !data.confidenceLevel) return "Please pick the statement that best reflects where you are now.";
    if (step === 7 && (data.confidenceDrainers.length < 1 || data.confidenceDrainers.length > 3))
      return "Please choose up to 3 areas that are draining your confidence most right now.";
    if (step === 8 && (data.energyLevel === null || data.energyLevel < 1 || data.energyLevel > 10)) return "Please choose your energy level from 1 to 10.";
    if (step === 9 && !data.exerciseHabits) return "Please select your current exercise habit.";
    if (step === 10 && !data.timeAvailablePerWeek) return "Please choose your realistic weekly time availability.";
    if (step === 11 && !data.confidenceOutcome) return "Please choose what confidence would look like for you.";
    if (step === 12 && !data.coachingBefore) return "Please choose the option that matches your experience.";
    if (step === 14 && (data.readiness === null || data.readiness < 1 || data.readiness > 5)) return "Please choose your readiness from 1 to 5.";
    if (step === 15 && !data.termsAccepted) return "Please accept the terms to continue with your assessment.";
    return "";
  };

  const next = () => {
    const validationError = validateCurrentStep();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setStep((s) => Math.min(s + 1, totalSteps - 1));
  };

  const back = () => {
    setError("");
    setStep((s) => Math.max(s - 1, 0));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const params = new URLSearchParams(window.location.search);
      const utm = {
        source: params.get("utm_source") || undefined,
        medium: params.get("utm_medium") || undefined,
        campaign: params.get("utm_campaign") || undefined,
        term: params.get("utm_term") || undefined,
        content: params.get("utm_content") || undefined,
      };

      const payload = {
        ...data,
        source: "rafa_confidence_reset_assessment",
        timestamp: new Date().toISOString(),
        utm: Object.values(utm).some(Boolean) ? utm : undefined,
      };

      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "We couldn't submit right now. Please try again in a moment.");
      }

      setIsSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 p-6 flex items-center justify-center">
        <div className="max-w-xl w-full rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Thank you {data.firstName || "there"} 💪</h1>
          <p className="text-slate-300">
            Rafa will be in touch via WhatsApp within 24–48 hours. You&apos;ve already taken the hardest step.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8">
      <div className="max-w-2xl mx-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 md:p-8">
        <div className="mb-6">
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-cyan-500 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-xs text-slate-400 mt-2">Step {step + 1} of {totalSteps}</p>
        </div>

        <form onSubmit={submit}>
          {step === 0 && (
            <section>
              <h1 className="text-3xl font-bold mb-3">Confidence Reset Assessment</h1>
              <p className="text-slate-300 mb-6">Let&apos;s find out where you are and how Rafa can help you feel strong and confident again.</p>
              <button type="button" onClick={next} className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-5 py-3 rounded-lg">Start my assessment</button>
            </section>
          )}

          {step === 1 && <Input label="First name" value={data.firstName} onChange={(v) => setData({ ...data, firstName: v })} />}

          {step === 2 && (
            <RadioGroup
              label="Age range"
              value={data.ageRange}
              onChange={(v) => setData({ ...data, ageRange: v as AgeRange })}
              options={[
                ["25-30", "25–30"],
                ["31-39", "31–39"],
                ["40-49", "40–49"],
                ["50-55", "50–55"],
              ]}
            />
          )}

          {step === 3 && (
            <Input
              label="WhatsApp number"
              value={data.whatsappNumber}
              onChange={(v) => setData({ ...data, whatsappNumber: v })}
              placeholder="+353851234567"
            />
          )}

          {step === 4 && <Input label="Email address" value={data.email} onChange={(v) => setData({ ...data, email: v })} type="email" />}

          {step === 5 && (
            <RadioGroup
              label="Are you a mum?"
              value={data.isMum}
              onChange={(v) => setData({ ...data, isMum: v as MumStatus })}
              options={[
                ["yes", "Yes"],
                ["no", "No"],
                ["prefer_not_to_say", "Prefer not to say"],
              ]}
            />
          )}

          {step === 6 && (
            <RadioGroup
              label="Confidence right now"
              value={data.confidenceLevel}
              onChange={(v) => setData({ ...data, confidenceLevel: v as ConfidenceLevel })}
              options={[
                ["very_low", "Very low — I barely recognise myself"],
                ["low", "Low — struggling more than I show"],
                ["average", "Average — okay some days"],
                ["decent", "Decent — but I know I can feel better"],
              ]}
            />
          )}

          {step === 7 && (
            <CheckboxMulti
              label="What's draining your confidence most? (up to 3)"
              selected={data.confidenceDrainers}
              onToggle={(item) => {
                const already = data.confidenceDrainers.includes(item);
                if (already) {
                  setData({ ...data, confidenceDrainers: data.confidenceDrainers.filter((i) => i !== item) });
                } else if (data.confidenceDrainers.length < 3) {
                  setData({ ...data, confidenceDrainers: [...data.confidenceDrainers, item] });
                }
              }}
              options={[
                ["body", "How I feel in my body"],
                ["low_energy", "Low energy and fatigue"],
                ["lost_identity", "Lost my identity"],
                ["no_time", "No time for myself"],
                ["consistency", "Lack of consistency"],
                ["comparison", "Comparison to others"],
                ["transition", "Life transition (relationship, career, motherhood)"],
              ]}
            />
          )}

          {step === 8 && <RangeStep label="Energy level (1 = Running on empty, 10 = Full of life)" value={data.energyLevel} onChange={(n) => setData({ ...data, energyLevel: n })} min={1} max={10} />}

          {step === 9 && (
            <RadioGroup
              label="Exercise habits"
              value={data.exerciseHabits}
              onChange={(v) => setData({ ...data, exerciseHabits: v as ExerciseHabit })}
              options={[
                ["none", "None"],
                ["occasionally", "Occasionally"],
                ["1-2x", "1–2x per week"],
                ["3plus", "3+ per week"],
              ]}
            />
          )}

          {step === 10 && (
            <RadioGroup
              label="Time available per week"
              value={data.timeAvailablePerWeek}
              onChange={(v) => setData({ ...data, timeAvailablePerWeek: v as TimeAvailable })}
              options={[
                ["under_2", "Under 2hrs"],
                ["2_3", "2–3hrs"],
                ["4plus", "4hrs+"],
              ]}
            />
          )}

          {step === 11 && (
            <RadioGroup
              label="What would confidence look like?"
              value={data.confidenceOutcome}
              onChange={(v) => setData({ ...data, confidenceOutcome: v as GoalLookLike })}
              options={[
                ["strong_body", "Strong in my body"],
                ["energy", "Energy to show up"],
                ["proud_identity", "Proud of who I am"],
                ["all_of_the_above", "All of the above"],
              ]}
            />
          )}

          {step === 12 && (
            <RadioGroup
              label="Tried coaching before?"
              value={data.coachingBefore}
              onChange={(v) => setData({ ...data, coachingBefore: v as CoachingHistory })}
              options={[
                ["yes_didnt_stick", "Yes, didn&apos;t stick"],
                ["yes_stopped", "Yes, but stopped"],
                ["no_first_time", "No, first time"],
                ["tried_alone", "Tried things on my own"],
              ]}
            />
          )}

          {step === 13 && (
            <div>
              <label className="block text-sm font-medium mb-2">What&apos;s held you back? (optional)</label>
              <textarea
                className="w-full rounded-lg bg-slate-800 border border-slate-700 p-3"
                placeholder="Share whatever feels true for you — no pressure."
                rows={5}
                value={data.heldBackReason}
                onChange={(e) => setData({ ...data, heldBackReason: e.target.value })}
              />
            </div>
          )}

          {step === 14 && <RangeStep label="Readiness (1 = Still figuring it out, 5 = Ready, need right support)" value={data.readiness} onChange={(n) => setData({ ...data, readiness: n })} min={1} max={5} />}

          {step === 15 && (
            <label className="flex gap-3 items-start bg-slate-800 border border-slate-700 rounded-lg p-4">
              <input
                type="checkbox"
                className="mt-1"
                checked={data.termsAccepted}
                onChange={(e) => setData({ ...data, termsAccepted: e.target.checked })}
              />
              <span className="text-sm text-slate-200">I agree to the Terms & Conditions and consent to being contacted about this assessment.</span>
            </label>
          )}

          {step === 16 && (
            <section>
              <h2 className="text-xl font-semibold mb-2">Ready to submit?</h2>
              <p className="text-slate-300 mb-4">You’re doing great. Submit your Confidence Reset Assessment and Rafa will follow up with care.</p>
              <button disabled={isSubmitting} type="submit" className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-semibold px-5 py-3 rounded-lg">
                {isSubmitting ? "Submitting..." : "Submit assessment"}
              </button>
            </section>
          )}

          {error && <p className="mt-4 text-rose-300 text-sm">{error}</p>}

          {step > 0 && step < 16 && (
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={back} className="px-4 py-2 rounded-lg border border-slate-700 hover:bg-slate-800">Back</button>
              <button type="button" onClick={next} className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold">Continue</button>
            </div>
          )}
        </form>
      </div>
    </main>
  );
}

function Input({ label, value, onChange, type = "text", placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2">{label}</label>
      <input
        type={type}
        className="w-full rounded-lg bg-slate-800 border border-slate-700 p-3"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function RadioGroup({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <div>
      <p className="text-sm font-medium mb-2">{label}</p>
      <div className="space-y-2">
        {options.map(([key, text]) => (
          <label key={key} className="flex items-start gap-3 rounded-lg border border-slate-700 bg-slate-800 p-3 cursor-pointer hover:bg-slate-700">
            <input type="radio" checked={value === key} onChange={() => onChange(key)} className="mt-1" />
            <span>{text}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function CheckboxMulti({ label, selected, onToggle, options }: { label: string; selected: DrainOption[]; onToggle: (v: DrainOption) => void; options: [DrainOption, string][] }) {
  return (
    <div>
      <p className="text-sm font-medium mb-2">{label}</p>
      <div className="space-y-2">
        {options.map(([key, text]) => (
          <label key={key} className="flex items-start gap-3 rounded-lg border border-slate-700 bg-slate-800 p-3 cursor-pointer hover:bg-slate-700">
            <input type="checkbox" checked={selected.includes(key)} onChange={() => onToggle(key)} className="mt-1" />
            <span>{text}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function RangeStep({ label, value, onChange, min, max }: { label: string; value: number | null; onChange: (n: number) => void; min: number; max: number }) {
  return (
    <div>
      <p className="text-sm font-medium mb-2">{label}</p>
      <input type="range" min={min} max={max} value={value ?? min} onChange={(e) => onChange(Number(e.target.value))} className="w-full" />
      <p className="mt-2 text-sm text-cyan-300">Selected: {value ?? min}</p>
    </div>
  );
}
