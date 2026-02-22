"use client";

import { FormEvent, useMemo, useState } from "react";

type FormData = {
  firstName: string;
  dateOfBirth: string;
  age: number | null;
  ageRange: "25-30" | "31-39" | "40-49" | "50-55" | "";
  whatsappNumber: string;
  email: string;
  isMum: "yes" | "no" | "prefer_not_to_say" | "";
  confidenceLevel: "very_low" | "low" | "average" | "decent" | "";
  confidenceDrainers: string[];
  energyLevel: number | null;
  exerciseHabits: "none" | "occasionally" | "1-2x" | "3plus" | "";
  timeAvailablePerWeek: "under_2" | "2_3" | "4plus" | "";
  confidenceOutcome: "strong_body" | "energy" | "proud_identity" | "all_of_the_above" | "";
  coachingBefore: "yes_didnt_stick" | "yes_stopped" | "no_first_time" | "tried_alone" | "";
  heldBackReason: string;
  biologicalSex: "female" | "male" | "prefer_not_to_say" | "";
  heightCm: number | null;
  bodyWeightKg: number | null;
  bigGoals: string;
  goalTimeline: string;
  whyImportant: string;
  stressLevel: number | null;
  currentDiet: string;
  foodAllergies: string;
  physicalConditions: string;
  readiness: number | null;
  termsAccepted: boolean;
};

const initialData: FormData = {
  firstName: "",
  dateOfBirth: "",
  age: null,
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
  biologicalSex: "",
  heightCm: null,
  bodyWeightKg: null,
  bigGoals: "",
  goalTimeline: "",
  whyImportant: "",
  stressLevel: null,
  currentDiet: "",
  foodAllergies: "",
  physicalConditions: "",
  readiness: null,
  termsAccepted: false,
};

function calcAge(dateOfBirth: string): number | null {
  if (!dateOfBirth) return null;
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age--;
  return age;
}

export default function Home() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(initialData);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const totalSteps = 25;
  const progress = useMemo(() => Math.round((step / (totalSteps - 1)) * 100), [step]);

  const validate = () => {
    if (step === 1 && !data.firstName.trim()) return "Please share your first name so Rafa can support you personally.";
    if (step === 2 && !data.dateOfBirth) return "Please add your date of birth so we can tailor your training safely.";
    if (step === 2 && (data.age ?? 0) < 18) return "This program is for adults. Please check your date of birth.";
    if (step === 3 && !data.ageRange) return "Please choose your age range.";
    if (step === 4 && !/^\+353\d{7,10}$/.test(data.whatsappNumber.trim())) return "Please enter a valid Irish WhatsApp number (example: +353851234567).";
    if (step === 5 && !/^\S+@\S+\.\S+$/.test(data.email.trim())) return "Please enter a valid email address.";
    if (step === 6 && !data.isMum) return "Please choose one option.";
    if (step === 7 && !data.confidenceLevel) return "Please choose the option that best describes you today.";
    if (step === 8 && (data.confidenceDrainers.length < 1 || data.confidenceDrainers.length > 3)) return "Please select up to 3 confidence drainers.";
    if (step === 9 && !data.energyLevel) return "Please choose your energy level.";
    if (step === 10 && !data.exerciseHabits) return "Please choose your current exercise habit.";
    if (step === 11 && !data.timeAvailablePerWeek) return "Please choose how much time you can realistically commit.";
    if (step === 12 && !data.confidenceOutcome) return "Please choose what confidence would look like for you.";
    if (step === 13 && !data.coachingBefore) return "Please select your past coaching experience.";
    if (step === 15 && !data.biologicalSex) return "Please choose one option.";
    if (step === 16 && (!data.heightCm || !data.bodyWeightKg)) return "Please add your current height and body weight.";
    if (step === 17 && data.bigGoals.trim().length < 10) return "Please share your main goals in a bit more detail (at least 10 characters).";
    if (step === 18 && data.goalTimeline.trim().length < 3) return "Please share your timeline.";
    if (step === 19 && data.whyImportant.trim().length < 10) return "Please share why this matters to you (at least 10 characters).";
    if (step === 20 && !data.stressLevel) return "Please choose your stress level.";
    if (step === 21 && data.currentDiet.trim().length < 5) return "Please briefly describe your current nutrition routine.";
    if (step === 22 && data.foodAllergies.trim().length < 2) return "Please type “none” if no allergies.";
    if (step === 23 && !data.readiness) return "Please choose your readiness level.";
    if (step === 23 && !data.termsAccepted) return "Please accept the Terms & Conditions to submit.";
    return "";
  };

  const next = () => {
    const msg = validate();
    if (msg) {
      setError(msg);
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
        source: "rafa_confidence_reset_assessment",
        timestamp: new Date().toISOString(),
        ...data,
        utm: Object.values(utm).some(Boolean) ? utm : undefined,
      };

      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "We couldn&apos;t submit right now. Please try again in a moment.");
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
          <p className="text-slate-300">Rafa will be in touch via WhatsApp within 24–48 hours. You&apos;ve already taken the hardest step.</p>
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
            <div>
              <Input label="Date of birth" type="date" value={data.dateOfBirth} onChange={(v) => setData({ ...data, dateOfBirth: v, age: calcAge(v) })} />
              {data.age ? <p className="text-cyan-300 text-sm mt-2">Calculated age: {data.age}</p> : null}
            </div>
          )}

          {step === 3 && <RadioGroup label="Age range" value={data.ageRange} onChange={(v) => setData({ ...data, ageRange: v as FormData["ageRange"] })} options={[["25-30", "25–30"], ["31-39", "31–39"], ["40-49", "40–49"], ["50-55", "50–55"]]} />}

          {step === 4 && <Input label="WhatsApp number" value={data.whatsappNumber} onChange={(v) => setData({ ...data, whatsappNumber: v })} placeholder="+353851234567" />}
          {step === 5 && <Input label="Email address" type="email" value={data.email} onChange={(v) => setData({ ...data, email: v })} />}
          {step === 6 && <RadioGroup label="Are you a mum?" value={data.isMum} onChange={(v) => setData({ ...data, isMum: v as FormData["isMum"] })} options={[["yes", "Yes"], ["no", "No"], ["prefer_not_to_say", "Prefer not to say"]]} />}

          {step === 7 && <RadioGroup label="Confidence right now" value={data.confidenceLevel} onChange={(v) => setData({ ...data, confidenceLevel: v as FormData["confidenceLevel"] })} options={[["very_low", "Very low — I barely recognise myself"], ["low", "Low — struggling more than I show"], ["average", "Average — okay some days"], ["decent", "Decent — but I know I can feel better"]]} />}

          {step === 8 && <CheckboxMulti label="What&apos;s draining your confidence most? (up to 3)" selected={data.confidenceDrainers} onToggle={(item) => {
            const already = data.confidenceDrainers.includes(item);
            if (already) setData({ ...data, confidenceDrainers: data.confidenceDrainers.filter((i) => i !== item) });
            else if (data.confidenceDrainers.length < 3) setData({ ...data, confidenceDrainers: [...data.confidenceDrainers, item] });
          }} options={[["body", "How I feel in my body"], ["low_energy", "Low energy and fatigue"], ["lost_identity", "Lost my identity"], ["no_time", "No time for myself"], ["consistency", "Lack of consistency"], ["comparison", "Comparison to others"], ["transition", "Life transition (relationship, career, motherhood)"]]} />}

          {step === 9 && <RangeStep label="Energy level (1 = Running on empty, 10 = Full of life)" value={data.energyLevel} onChange={(n) => setData({ ...data, energyLevel: n })} min={1} max={10} />}
          {step === 10 && <RadioGroup label="Exercise habits" value={data.exerciseHabits} onChange={(v) => setData({ ...data, exerciseHabits: v as FormData["exerciseHabits"] })} options={[["none", "None"], ["occasionally", "Occasionally"], ["1-2x", "1–2x per week"], ["3plus", "3+ per week"]]} />}
          {step === 11 && <RadioGroup label="Time available per week" value={data.timeAvailablePerWeek} onChange={(v) => setData({ ...data, timeAvailablePerWeek: v as FormData["timeAvailablePerWeek"] })} options={[["under_2", "Under 2hrs"], ["2_3", "2–3hrs"], ["4plus", "4hrs+"]]} />}
          {step === 12 && <RadioGroup label="What would confidence look like?" value={data.confidenceOutcome} onChange={(v) => setData({ ...data, confidenceOutcome: v as FormData["confidenceOutcome"] })} options={[["strong_body", "Strong in my body"], ["energy", "Energy to show up"], ["proud_identity", "Proud of who I am"], ["all_of_the_above", "All of the above"]]} />}
          {step === 13 && <RadioGroup label="Tried coaching before?" value={data.coachingBefore} onChange={(v) => setData({ ...data, coachingBefore: v as FormData["coachingBefore"] })} options={[["yes_didnt_stick", "Yes, didn&apos;t stick"], ["yes_stopped", "Yes, but stopped"], ["no_first_time", "No, first time"], ["tried_alone", "Tried things on my own"]]} />}

          {step === 14 && <TextArea label="What&apos;s held you back? (optional)" value={data.heldBackReason} onChange={(v) => setData({ ...data, heldBackReason: v })} placeholder="Share whatever feels true for you — no pressure." />}

          {step === 15 && <RadioGroup label="Biological sex" value={data.biologicalSex} onChange={(v) => setData({ ...data, biologicalSex: v as FormData["biologicalSex"] })} options={[["female", "Female"], ["male", "Male"], ["prefer_not_to_say", "Prefer not to say"]]} />}

          {step === 16 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <NumberInput label="Height (cm)" value={data.heightCm} onChange={(n) => setData({ ...data, heightCm: n })} min={120} max={230} />
              <NumberInput label="Body weight (kg)" value={data.bodyWeightKg} onChange={(n) => setData({ ...data, bodyWeightKg: n })} min={35} max={250} />
            </div>
          )}

          {step === 17 && <TextArea label="What are your big goals while working with Rafa?" value={data.bigGoals} onChange={(v) => setData({ ...data, bigGoals: v })} />}
          {step === 18 && <TextArea label="When would you like to achieve these goals?" value={data.goalTimeline} onChange={(v) => setData({ ...data, goalTimeline: v })} />}
          {step === 19 && <TextArea label="Why is this important to you right now?" value={data.whyImportant} onChange={(v) => setData({ ...data, whyImportant: v })} />}
          {step === 20 && <RangeStep label="Stress level (0 = calm, 10 = very high stress)" value={data.stressLevel} onChange={(n) => setData({ ...data, stressLevel: n })} min={0} max={10} />}
          {step === 21 && <TextArea label="Briefly describe your current nutrition routine" value={data.currentDiet} onChange={(v) => setData({ ...data, currentDiet: v })} />}
          {step === 22 && (
            <div className="space-y-4">
              <TextArea label="Food allergies or intolerances" value={data.foodAllergies} onChange={(v) => setData({ ...data, foodAllergies: v })} placeholder="Type 'none' if no allergies." />
              <TextArea label="Physical conditions or injuries we should know about" value={data.physicalConditions} onChange={(v) => setData({ ...data, physicalConditions: v })} placeholder="Type 'none' if not applicable." />
            </div>
          )}

          {step === 23 && (
            <div className="space-y-4">
              <RangeStep label="Readiness (1 = Still figuring it out, 5 = Ready and need support)" value={data.readiness} onChange={(n) => setData({ ...data, readiness: n })} min={1} max={5} />
              <label className="flex gap-3 items-start bg-slate-800 border border-slate-700 rounded-lg p-4">
                <input type="checkbox" className="mt-1" checked={data.termsAccepted} onChange={(e) => setData({ ...data, termsAccepted: e.target.checked })} />
                <span className="text-sm text-slate-200">I accept the Terms & Conditions and agree to be contacted about my assessment.</span>
              </label>
            </div>
          )}

          {step === 24 && (
            <section>
              <h2 className="text-xl font-semibold mb-2">Final step ✅</h2>
              <p className="text-slate-300 mb-4">You&apos;re doing great. Submit your assessment and Rafa will follow up with care.</p>
              <button disabled={isSubmitting} type="submit" className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-semibold px-5 py-3 rounded-lg">{isSubmitting ? "Submitting..." : "Submit assessment"}</button>
            </section>
          )}

          {error && <p className="mt-4 text-rose-300 text-sm">{error}</p>}

          {step > 0 && step < 24 && (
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
      <input type={type} className="w-full rounded-lg bg-slate-800 border border-slate-700 p-3" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function NumberInput({ label, value, onChange, min, max }: { label: string; value: number | null; onChange: (v: number | null) => void; min: number; max: number }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2">{label}</label>
      <input
        type="number"
        min={min}
        max={max}
        className="w-full rounded-lg bg-slate-800 border border-slate-700 p-3"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
      />
    </div>
  );
}

function TextArea({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2">{label}</label>
      <textarea className="w-full rounded-lg bg-slate-800 border border-slate-700 p-3" rows={5} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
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

function CheckboxMulti({ label, selected, onToggle, options }: { label: string; selected: string[]; onToggle: (v: string) => void; options: [string, string][] }) {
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
