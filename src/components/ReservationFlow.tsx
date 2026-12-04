"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { submitReservation } from "@/app/reserve/actions";
import { BookingCalendar } from "@/components/BookingCalendar";
import { restaurant } from "@/lib/restaurant";
import {
  type FieldErrors,
  type ReservationInput,
  bookableDates,
  bookingRules,
  createReference,
  formatDateLong,
  formatDateParts,
  formatTime,
  occasions,
  timeSlots,
  validateReservation,
  whatsappUrl,
} from "@/lib/reservations";

const steps = ["Guests", "Date", "Time", "Details", "Review"] as const;
type Step = 0 | 1 | 2 | 3 | 4;

/** Which step a field lives on, so an error can send the guest back to it. */
const fieldStep: Partial<Record<keyof ReservationInput, Step>> = {
  partySize: 0,
  date: 1,
  time: 2,
  name: 3,
  phone: 3,
  email: 3,
  occasion: 3,
  notes: 3,
};

const emptyDetails = { name: "", phone: "", email: "", occasion: "", notes: "" };

// Dates and times depend on "now" in the visitor's session, so they are only
// computed in the browser (the server snapshot is `false`).
const subscribe = () => () => {};
const useIsClient = () => useSyncExternalStore(subscribe, () => true, () => false);

function groupSlots(slots: string[]) {
  const groups: { label: string; slots: string[] }[] = [
    { label: "Lunch", slots: [] },
    { label: "Afternoon", slots: [] },
    { label: "Evening", slots: [] },
  ];
  for (const s of slots) {
    const h = Number(s.slice(0, 2));
    groups[h < 15 ? 0 : h < 17 ? 1 : 2].slots.push(s);
  }
  return groups.filter((g) => g.slots.length > 0);
}

/** Booking in progress, kept for this browser tab so a refresh doesn't lose it. */
const PROGRESS_KEY = "wabisabi:reservation";

type Progress = {
  step: Step;
  partySize: number | null;
  date: string | null;
  time: string | null;
  details: typeof emptyDetails;
};

/** Saved progress, with any date or time that is no longer bookable dropped. */
function readProgress(): Progress | null {
  try {
    const raw = sessionStorage.getItem(PROGRESS_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<Progress>;
    const partySize =
      typeof p.partySize === "number" && p.partySize >= bookingRules.minParty && p.partySize <= bookingRules.maxPartyOnline
        ? p.partySize
        : null;
    const date = typeof p.date === "string" && bookableDates().includes(p.date) && timeSlots(p.date).length > 0 ? p.date : null;
    const time = date && typeof p.time === "string" && timeSlots(date).includes(p.time) ? p.time : null;
    const details = { ...emptyDetails };
    for (const key of Object.keys(emptyDetails) as (keyof typeof emptyDetails)[]) {
      if (typeof p.details?.[key] === "string") details[key] = p.details[key];
    }
    // Never resume past the first step that still needs an answer.
    const furthest: Step = partySize === null ? 0 : date === null ? 1 : time === null ? 2 : 4;
    const step = Math.min(typeof p.step === "number" ? p.step : 0, furthest) as Step;
    return { step, partySize, date, time, details };
  } catch {
    return null;
  }
}

export function ReservationFlow() {
  // Saved progress lives in the browser, so it is read once the page is running
  // there; the flow then remounts with it (identical if nothing was saved).
  const isClient = useIsClient();
  return <Flow key={isClient ? "browser" : "server"} saved={isClient ? readProgress() : null} />;
}

function Flow({ saved }: { saved: Progress | null }) {
  const isClient = useIsClient();
  const [step, setStep] = useState<Step>(saved?.step ?? 0);
  const [partySize, setPartySize] = useState<number | null>(saved?.partySize ?? null);
  const [date, setDate] = useState<string | null>(saved?.date ?? null);
  const [time, setTime] = useState<string | null>(saved?.time ?? null);
  const [details, setDetails] = useState(saved?.details ?? emptyDetails);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<{ reservation: ReservationInput; emailSent: boolean } | null>(null);
  /** Review step: editing the booking in place, with a copy to restore on cancel. */
  const [editing, setEditing] = useState(false);
  const [beforeEdit, setBeforeEdit] = useState<{
    partySize: number | null;
    date: string | null;
    time: string | null;
    details: typeof emptyDetails;
  } | null>(null);

  const dates = useMemo(() => (isClient ? bookableDates() : []), [isClient]);
  const slots = useMemo(() => (isClient && date ? timeSlots(date) : []), [isClient, date]);

  const furthestStep: Step = partySize === null ? 0 : date === null ? 1 : time === null ? 2 : 3;

  // Keep the booking in progress for this tab; forget it once the request is sent.
  useEffect(() => {
    if (!isClient) return;
    try {
      if (done) sessionStorage.removeItem(PROGRESS_KEY);
      else sessionStorage.setItem(PROGRESS_KEY, JSON.stringify({ step, partySize, date, time, details }));
    } catch {}
  }, [isClient, done, step, partySize, date, time, details]);

  const goTo = (s: Step) => {
    setStep(s);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const chooseDate = (d: string) => {
    if (d !== date) setTime(null);
    setDate(d);
    setErrors({});
    goTo(2);
  };

  const buildReservation = (reference: string): ReservationInput => ({
    reference,
    partySize: partySize ?? 0,
    date: date ?? "",
    time: time ?? "",
    ...details,
  });

  function handleDetailsNext(e: React.FormEvent) {
    e.preventDefault();
    const all = validateReservation(buildReservation("WS-AAAAA"));
    const detailErrors: FieldErrors = {};
    for (const key of ["name", "phone", "email", "occasion", "notes"] as const) {
      if (all[key]) detailErrors[key] = all[key];
    }
    setErrors(detailErrors);
    if (Object.keys(detailErrors).length === 0) goTo(4);
  }

  function startEditing() {
    setBeforeEdit({ partySize, date, time, details });
    setErrors({});
    setFormMessage(null);
    setEditing(true);
  }

  function cancelEditing() {
    if (beforeEdit) {
      setPartySize(beforeEdit.partySize);
      setDate(beforeEdit.date);
      setTime(beforeEdit.time);
      setDetails(beforeEdit.details);
    }
    setErrors({});
    setEditing(false);
  }

  function saveEditing(e: React.FormEvent) {
    e.preventDefault();
    const all = validateReservation(buildReservation("WS-AAAAA"));
    setErrors(all);
    if (Object.keys(all).length === 0) setEditing(false);
  }

  async function handleSubmit() {
    const reservation = buildReservation(createReference());
    const clientErrors = validateReservation(reservation);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      const first = Object.keys(clientErrors)[0] as keyof ReservationInput;
      if (first === "time") setTime(null);
      goTo(fieldStep[first] ?? 0);
      return;
    }

    setPending(true);
    setFormMessage(null);
    // Start the email request, then open WhatsApp in the same click so the
    // browser doesn't block the new window.
    const request = submitReservation({ ...reservation, company: honeypot });
    window.open(whatsappUrl(reservation), "_blank", "noopener,noreferrer");

    try {
      const result = await request;
      if (result.ok) {
        setDone({ reservation, emailSent: result.emailSent });
        window.scrollTo({ top: 0 });
      } else {
        setErrors(result.errors);
        setFormMessage(result.message ?? "Please check your booking details.");
      }
    } catch {
      // WhatsApp has already opened, so the guest can still complete the request there.
      setDone({ reservation, emailSent: false });
    } finally {
      setPending(false);
    }
  }

  if (done) return <Confirmation {...done} />;

  return (
    <div>
      {/* Step indicator */}
      <ol className="grid grid-cols-5 gap-2 border-b border-ink/15 pb-6" aria-label="Booking steps">
        {steps.map((label, i) => {
          const reachable = i <= Math.max(furthestStep, step);
          const current = i === step;
          return (
            <li key={label}>
              <button
                type="button"
                disabled={!reachable || pending || (editing && i === 4)}
                onClick={() => {
                  if (editing) cancelEditing();
                  goTo(i as Step);
                }}
                aria-current={current ? "step" : undefined}
                className={`w-full text-left transition-opacity disabled:cursor-default ${
                  current ? "text-ember" : reachable ? "text-ink hover:opacity-70" : "text-ink/30"
                }`}
              >
                <span className="block font-display text-lg font-black md:text-2xl">0{i + 1}</span>
                <span className="eyebrow mt-1 hidden sm:block">{label}</span>
                <span className={`mt-3 block h-0.5 ${current ? "bg-ember" : reachable ? "bg-ink/40" : "bg-ink/10"}`} />
              </button>
            </li>
          );
        })}
      </ol>

      <div className="py-10 md:py-14">
        {step === 0 && (
          <StepPanel title="How many guests?">
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
              {Array.from({ length: bookingRules.maxPartyOnline }, (_, i) => i + 1).map((n) => (
                <ChoiceButton
                  key={n}
                  selected={partySize === n}
                  onClick={() => {
                    setPartySize(n);
                    goTo(1);
                  }}
                  className="aspect-square font-display text-2xl font-black md:text-3xl"
                >
                  {n}
                </ChoiceButton>
              ))}
            </div>
            <p className="mt-8 text-sm text-ink/70">
              Party of {bookingRules.maxPartyOnline + 1} or more?{" "}
              <a href={`tel:${restaurant.phone.tel}`} className="text-ember underline underline-offset-4">
                Call {restaurant.phone.display}
              </a>{" "}
              and we’ll set you up.
            </p>
          </StepPanel>
        )}

        {step === 1 && (
          <StepPanel title="Pick a date" error={errors.date}>
            {!isClient ? (
              <p className="text-ink/60">Loading dates…</p>
            ) : (
              <>
                <h3 className="eyebrow text-ink/60">This week</h3>
                <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7 sm:gap-3">
                  {dates.slice(0, 7).map((d, i) => {
                    const { weekday, day, month } = formatDateParts(d);
                    const available = timeSlots(d).length > 0;
                    return (
                      <ChoiceButton
                        key={d}
                        selected={date === d}
                        disabled={!available}
                        aria-label={`${formatDateLong(d)}${available ? "" : " (no more tables today)"}`}
                        onClick={() => chooseDate(d)}
                        className="flex flex-col items-center py-3 sm:py-4"
                      >
                        <span className="eyebrow">{i === 0 ? "Today" : weekday}</span>
                        <span className="mt-1 font-display text-2xl font-black sm:text-3xl">{day}</span>
                        <span className="eyebrow opacity-70">{month}</span>
                      </ChoiceButton>
                    );
                  })}
                </div>

                <h3 className="eyebrow mt-10 text-ink/60">
                  Booking ahead? Choose any date in the next {bookingRules.windowMonths} months
                </h3>
                <div className="mt-3">
                  <BookingCalendar
                    dates={dates}
                    isAvailable={(d) => timeSlots(d).length > 0}
                    selected={date}
                    onSelect={chooseDate}
                  />
                </div>
              </>
            )}
          </StepPanel>
        )}

        {step === 2 && date && (
          <StepPanel title="Choose a time" subtitle={formatDateLong(date)} error={errors.time}>
            {slots.length === 0 ? (
              <p className="text-ink/70">
                No more tables online for this date.{" "}
                <button type="button" onClick={() => goTo(1)} className="text-ember underline underline-offset-4">
                  Pick another day
                </button>
                .
              </p>
            ) : (
              <div className="space-y-8">
                {groupSlots(slots).map((group) => (
                  <div key={group.label}>
                    <h3 className="eyebrow text-ink/60">{group.label}</h3>
                    <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-7">
                      {group.slots.map((s) => (
                        <ChoiceButton
                          key={s}
                          selected={time === s}
                          onClick={() => {
                            setTime(s);
                            setErrors({});
                            goTo(3);
                          }}
                          className="py-3 text-sm font-medium"
                        >
                          {formatTime(s)}
                        </ChoiceButton>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </StepPanel>
        )}

        {step === 3 && (
          <StepPanel title="Your details">
            <form onSubmit={handleDetailsNext} noValidate className="grid gap-6 md:grid-cols-2">
              <Field label="Full name" error={errors.name}>
                <input
                  name="name"
                  autoComplete="name"
                  required
                  value={details.name}
                  onChange={(e) => setDetails({ ...details, name: e.target.value })}
                  className={inputClass(errors.name)}
                />
              </Field>
              <Field label="Phone number" hint="We’ll confirm on this number" error={errors.phone}>
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  required
                  placeholder="0803 000 0000"
                  value={details.phone}
                  onChange={(e) => setDetails({ ...details, phone: e.target.value })}
                  className={inputClass(errors.phone)}
                />
              </Field>
              <Field label="Email (optional)" error={errors.email}>
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={details.email}
                  onChange={(e) => setDetails({ ...details, email: e.target.value })}
                  className={inputClass(errors.email)}
                />
              </Field>
              <Field label="Occasion (optional)" error={errors.occasion}>
                <select
                  name="occasion"
                  value={details.occasion}
                  onChange={(e) => setDetails({ ...details, occasion: e.target.value })}
                  className={inputClass(errors.occasion)}
                >
                  <option value="">None</option>
                  {occasions.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </Field>
              <Field
                label="Notes (optional)"
                hint="Allergies, seating preferences, anything we should know"
                error={errors.notes}
                className="md:col-span-2"
              >
                <textarea
                  name="notes"
                  rows={3}
                  maxLength={bookingRules.maxNotesLength}
                  value={details.notes}
                  onChange={(e) => setDetails({ ...details, notes: e.target.value })}
                  className={inputClass(errors.notes)}
                />
              </Field>
              {/* Honeypot for bots; hidden from people and assistive tech */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
                <label>
                  Company
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </label>
              </div>
              <div className="flex justify-center md:col-span-2">
                <PrimaryButton type="submit">Review booking</PrimaryButton>
              </div>
            </form>
          </StepPanel>
        )}

        {step === 4 && editing && (
          <StepPanel title="Edit your booking">
            <form onSubmit={saveEditing} noValidate className="max-w-2xl">
              <div className="divide-y divide-ink/15 border-y border-ink/15">
                <EditRow label="Guests" error={errors.partySize}>
                  <select
                    name="partySize"
                    value={partySize ?? ""}
                    onChange={(e) => setPartySize(Number(e.target.value))}
                    className={editClass(errors.partySize)}
                  >
                    {Array.from({ length: bookingRules.maxPartyOnline }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "guest" : "guests"}
                      </option>
                    ))}
                  </select>
                </EditRow>
                <EditRow label="Date" error={errors.date}>
                  <select
                    name="date"
                    value={date ?? ""}
                    onChange={(e) => {
                      const d = e.target.value;
                      setDate(d);
                      // Keep the time if the new day still offers it.
                      if (time && !timeSlots(d).includes(time)) setTime(null);
                    }}
                    className={editClass(errors.date)}
                  >
                    {dates
                      .filter((d) => timeSlots(d).length > 0)
                      .map((d) => (
                        <option key={d} value={d}>
                          {formatDateLong(d)}
                        </option>
                      ))}
                  </select>
                </EditRow>
                <EditRow label="Time" error={errors.time}>
                  <select
                    name="time"
                    value={time ?? ""}
                    onChange={(e) => setTime(e.target.value || null)}
                    className={editClass(errors.time)}
                  >
                    {!time && <option value="">Choose a time</option>}
                    {slots.map((s) => (
                      <option key={s} value={s}>
                        {formatTime(s)}
                      </option>
                    ))}
                  </select>
                </EditRow>
                <EditRow label="Name" error={errors.name}>
                  <input
                    name="name"
                    autoComplete="name"
                    value={details.name}
                    onChange={(e) => setDetails({ ...details, name: e.target.value })}
                    className={editClass(errors.name)}
                  />
                </EditRow>
                <EditRow label="Phone" error={errors.phone}>
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    value={details.phone}
                    onChange={(e) => setDetails({ ...details, phone: e.target.value })}
                    className={editClass(errors.phone)}
                  />
                </EditRow>
                <EditRow label="Email" error={errors.email}>
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Optional"
                    value={details.email}
                    onChange={(e) => setDetails({ ...details, email: e.target.value })}
                    className={editClass(errors.email)}
                  />
                </EditRow>
                <EditRow label="Occasion" error={errors.occasion}>
                  <select
                    name="occasion"
                    value={details.occasion}
                    onChange={(e) => setDetails({ ...details, occasion: e.target.value })}
                    className={editClass(errors.occasion)}
                  >
                    <option value="">None</option>
                    {occasions.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </EditRow>
                <EditRow label="Notes" error={errors.notes}>
                  <textarea
                    name="notes"
                    rows={2}
                    maxLength={bookingRules.maxNotesLength}
                    placeholder="Optional"
                    value={details.notes}
                    onChange={(e) => setDetails({ ...details, notes: e.target.value })}
                    className={`${editClass(errors.notes)} resize-none`}
                  />
                </EditRow>
              </div>
              <div className="mt-8 flex items-center justify-center gap-3">
                <PrimaryButton type="submit">Save changes</PrimaryButton>
                <button
                  type="button"
                  onClick={cancelEditing}
                  className="shrink-0 rounded-full border border-ink/25 px-5 py-3 text-xs uppercase tracking-[0.12em] transition-colors hover:border-ink"
                >
                  Cancel
                </button>
              </div>
            </form>
          </StepPanel>
        )}

        {step === 4 && !editing && partySize && date && time && (
          <StepPanel title="Review & send">
            <SummaryList
              rows={[
                ["Guests", `${partySize} ${partySize === 1 ? "guest" : "guests"}`],
                ["Date", formatDateLong(date)],
                ["Time", formatTime(time)],
                ["Name", details.name],
                ["Phone", details.phone],
                ...(details.email ? ([["Email", details.email]] as const) : []),
                ...(details.occasion ? ([["Occasion", details.occasion]] as const) : []),
                ...(details.notes ? ([["Notes", details.notes]] as const) : []),
              ]}
            />
            <p className="mt-8 max-w-xl text-sm leading-relaxed text-ink/70">
              When you send, your request goes straight to our reservations team and WhatsApp opens with your
              booking filled in. Tap <strong className="text-ink">Send</strong> in WhatsApp so we can confirm with
              you there. Your table is confirmed once we reply.
            </p>
            {formMessage && (
              <p role="alert" className="mt-6 text-sm font-medium text-ember">
                {formMessage}
              </p>
            )}
            <div className="mt-8 flex items-center justify-center gap-3">
              <PrimaryButton type="button" onClick={handleSubmit} disabled={pending}>
                {pending ? (
                  "Sending…"
                ) : (
                  <>
                    <span className="sm:hidden">Send request</span>
                    <span className="hidden sm:inline">Send reservation request</span>
                  </>
                )}
              </PrimaryButton>
              <button
                type="button"
                onClick={startEditing}
                disabled={pending}
                className="shrink-0 rounded-full border border-ink/25 px-5 py-3 text-xs uppercase tracking-[0.12em] transition-colors hover:border-ink disabled:opacity-50"
              >
                Edit
              </button>
            </div>
          </StepPanel>
        )}

        {step > 0 && step < 4 && !pending && (
          <button
            type="button"
            onClick={() => goTo((step - 1) as Step)}
            className="eyebrow mx-auto mt-12 block text-ink/60 underline underline-offset-4 hover:text-ink"
          >
            ← Back
          </button>
        )}
      </div>
    </div>
  );
}

function Confirmation({ reservation, emailSent }: { reservation: ReservationInput; emailSent: boolean }) {
  return (
    <div className="py-6 md:py-10" role="status">
      <p className="eyebrow text-ember">Reference {reservation.reference}</p>
      <h2 className="mt-4 font-display text-4xl font-black uppercase leading-none md:text-6xl">
        Request sent.
      </h2>
      <p className="mt-6 max-w-xl leading-relaxed text-ink/75">
        {emailSent
          ? "Our reservations team has your request. Make sure you tapped Send in WhatsApp too; we’ll confirm your table there or by phone shortly."
          : "To finish, tap Send in WhatsApp; that’s how your request reaches us. We’ll confirm your table there or by phone shortly."}
      </p>

      <div className="mt-10 max-w-xl border-y border-ink/15 py-6">
        <p className="font-display text-2xl font-black uppercase">
          {reservation.partySize} {reservation.partySize === 1 ? "guest" : "guests"} · {formatTime(reservation.time)}
        </p>
        <p className="mt-2 text-ink/75">{formatDateLong(reservation.date)}</p>
        <p className="mt-1 text-ink/75">
          {restaurant.address.line1}, {restaurant.address.locality}
        </p>
      </div>

      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <a
          href={whatsappUrl(reservation)}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-ember px-7 py-3.5 text-sm font-medium uppercase tracking-[0.12em] text-cream transition-opacity hover:opacity-85"
        >
          {emailSent ? "Open WhatsApp again" : "Send on WhatsApp"}
        </a>
        <Link
          href="/"
          className="rounded-full border border-ink/25 px-7 py-3.5 text-sm uppercase tracking-[0.12em] transition-colors hover:border-ink"
        >
          Back to home
        </Link>
      </div>
      <p className="mt-8 text-sm text-ink/60">
        Need to change something? Call{" "}
        <a href={`tel:${restaurant.phone.tel}`} className="underline underline-offset-4">
          {restaurant.phone.display}
        </a>
        .
      </p>
    </div>
  );
}

function StepPanel({
  title,
  subtitle,
  error,
  children,
}: {
  title: string;
  subtitle?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rise" aria-labelledby="step-title">
      <h2 id="step-title" className="font-display text-3xl font-black uppercase leading-none md:text-5xl">
        {title}
      </h2>
      {subtitle && <p className="mt-3 text-ink/70">{subtitle}</p>}
      {error && (
        <p role="alert" className="mt-4 text-sm font-medium text-ember">
          {error}
        </p>
      )}
      <div className="mt-8 md:mt-10">{children}</div>
    </section>
  );
}

function ChoiceButton({
  selected,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      {...props}
      className={`border transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
        selected
          ? "border-ember bg-ember text-cream"
          : "border-ink/20 bg-cream text-ink enabled:hover:border-ink enabled:hover:bg-ink enabled:hover:text-cream"
      } ${className}`}
    />
  );
}

function PrimaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className="rounded-full bg-ink px-8 py-4 text-sm font-medium uppercase tracking-[0.12em] text-cream transition-colors hover:bg-ember disabled:cursor-wait disabled:opacity-60"
    />
  );
}

const inputClass = (error?: string) =>
  `mt-2 w-full border-b bg-transparent py-2.5 text-lg outline-none transition-colors focus:border-ember ${
    error ? "border-ember" : "border-ink/30"
  }`;

function Field({
  label,
  hint,
  error,
  className = "",
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="eyebrow text-ink/70">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="mt-2 block text-sm text-ember">
          {error}
        </span>
      ) : (
        hint && <span className="mt-2 block text-sm text-ink/50">{hint}</span>
      )}
    </label>
  );
}

const editClass = (error?: string) =>
  `w-full min-w-0 border-b bg-transparent py-1 text-base outline-none transition-colors focus:border-ember sm:text-lg ${
    error ? "border-ember" : "border-ink/30"
  }`;

/** One line of the review list, editable in place. */
function EditRow({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-4 py-3 sm:grid-cols-[7rem_minmax(0,1fr)]">
      <span className="eyebrow pt-2.5 text-ink/60">{label}</span>
      <span className="min-w-0">
        {children}
        {error && (
          <span role="alert" className="mt-1.5 block text-sm text-ember">
            {error}
          </span>
        )}
      </span>
    </label>
  );
}

function SummaryList({ rows }: { rows: readonly (readonly [string, string])[] }) {
  return (
    <dl className="max-w-2xl divide-y divide-ink/15 border-y border-ink/15">
      {rows.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-4 py-4 sm:grid-cols-[7rem_minmax(0,1fr)]">
          <dt className="eyebrow text-ink/60">{label}</dt>
          <dd className="text-base [overflow-wrap:anywhere] sm:text-lg">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
