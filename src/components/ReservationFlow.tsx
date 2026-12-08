"use client";

import Link from "next/link";
import { type FlairCalendar, HONEYPOT_FIELD, isClosedDay, isTimeUnavailable } from "@flair/sdk";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { submitReservation } from "@/app/reserve/actions";
import { BookingCalendar } from "@/components/BookingCalendar";
import { flairClient } from "@/lib/flair-client";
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

/** Shown next to the consent checkbox, and recorded in Flair with the booking. */
const CONSENT_TEXT = "I agree to Wabi Sabi storing my details so they can respond to this request.";

/**
 * Times that can be booked on a day: the opening hours, minus anything closed
 * or already full in Flair (when Flair is connected).
 */
function openSlots(calendar: FlairCalendar | null, day: string, guests: number): string[] {
  const slots = timeSlots(day);
  if (!calendar) return slots;
  if (isClosedDay(calendar, day)) return [];
  return slots.filter((t) => !isTimeUnavailable(calendar, day, t, guests));
}

/** How the request reached the restaurant, for the confirmation message. */
type SentVia = "flair" | "email" | "whatsapp";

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
function readProgress(calendar: FlairCalendar | null): Progress | null {
  try {
    const raw = sessionStorage.getItem(PROGRESS_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<Progress>;
    const partySize =
      typeof p.partySize === "number" && p.partySize >= bookingRules.minParty && p.partySize <= bookingRules.maxPartyOnline
        ? p.partySize
        : null;
    const guests = partySize ?? 1;
    const date =
      typeof p.date === "string" && bookableDates().includes(p.date) && openSlots(calendar, p.date, guests).length > 0
        ? p.date
        : null;
    const time = date && typeof p.time === "string" && openSlots(calendar, date, guests).includes(p.time) ? p.time : null;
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

export function ReservationFlow({ calendar = null }: { calendar?: FlairCalendar | null }) {
  // Saved progress lives in the browser, so it is read once the page is running
  // there; the flow then remounts with it (identical if nothing was saved).
  const isClient = useIsClient();
  return (
    <Flow key={isClient ? "browser" : "server"} saved={isClient ? readProgress(calendar) : null} calendar={calendar} />
  );
}

function Flow({ saved, calendar }: { saved: Progress | null; calendar: FlairCalendar | null }) {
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
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [done, setDone] = useState<{ reservation: ReservationInput; sentVia: SentVia } | null>(null);
  /** Review step: editing the booking in place, with a copy to restore on cancel. */
  const [editing, setEditing] = useState(false);
  const [beforeEdit, setBeforeEdit] = useState<{
    partySize: number | null;
    date: string | null;
    time: string | null;
    details: typeof emptyDetails;
  } | null>(null);

  const dates = useMemo(() => (isClient ? bookableDates() : []), [isClient]);
  const guests = partySize ?? 1;
  const open = (d: string) => openSlots(calendar, d, guests);
  const slots = useMemo(
    () => (isClient && date ? openSlots(calendar, date, partySize ?? 1) : []),
    [isClient, date, calendar, partySize],
  );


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
    const needsConsent = !consent;
    setConsentError(needsConsent ? "Please tick the box so we can hold your details for this booking." : null);
    if (Object.keys(detailErrors).length === 0 && !needsConsent) goTo(4);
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

    if (!consent) {
      setConsentError("Please tick the box so we can hold your details for this booking.");
      goTo(3);
      return;
    }

    setPending(true);
    setFormMessage(null);

    // Connected to Flair: the booking goes to the Flair dashboard.
    if (flairClient) {
      const result = await flairClient.submitForm(
        "reservation",
        {
          name: reservation.name.trim(),
          email: reservation.email.trim(),
          phone: reservation.phone.trim(),
          date: reservation.date,
          time: reservation.time,
          guests: reservation.partySize,
          occasion: reservation.occasion,
          notes: reservation.notes.trim(),
          reference: reservation.reference,
          [HONEYPOT_FIELD]: honeypot,
        },
        { consent: { given: consent, text: CONSENT_TEXT } },
      );
      setPending(false);
      if (result.ok) {
        // The restaurant asks for a deposit on this booking: pay it on Flair's page.
        if (result.payment) {
          sessionStorage.removeItem(PROGRESS_KEY);
          window.location.href = result.payment.url;
          return;
        }
        setDone({ reservation, sentVia: "flair" });
        window.scrollTo({ top: 0 });
        return;
      }
      const fieldErrors: FieldErrors = {};
      for (const [field, message] of Object.entries(result.fieldErrors)) {
        const key = (field === "guests" ? "partySize" : field) as keyof ReservationInput;
        if (key in fieldStep) fieldErrors[key] = message;
      }
      setErrors(fieldErrors);
      setFormMessage(
        result.retryAfter ? `Too many tries. Please wait ${result.retryAfter} seconds and try again.` : result.error,
      );
      // A time that has just filled up: send the guest back to choose another.
      const first = Object.keys(fieldErrors)[0] as keyof ReservationInput | undefined;
      if (first) {
        if (first === "time") setTime(null);
        goTo(fieldStep[first] ?? 0);
      }
      return;
    }

    // Not connected to Flair yet: email the team and open WhatsApp, as before.
    // Start the email request, then open WhatsApp in the same click so the
    // browser doesn't block the new window.
    const request = submitReservation({ ...reservation, company: honeypot });
    window.open(whatsappUrl(reservation), "_blank", "noopener,noreferrer");

    try {
      const result = await request;
      if (result.ok) {
        setDone({ reservation, sentVia: result.emailSent ? "email" : "whatsapp" });
        window.scrollTo({ top: 0 });
      } else {
        setErrors(result.errors);
        setFormMessage(result.message ?? "Please check your booking details.");
      }
    } catch {
      // WhatsApp has already opened, so the guest can still complete the request there.
      setDone({ reservation, sentVia: "whatsapp" });
    } finally {
      setPending(false);
    }
  }

  if (done) return <Confirmation {...done} />;

  return (
    <div>

      <div className="pb-10 md:pb-14">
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
                {/* Phones show the month calendar only (it marks today); larger screens also get a quick "this week" row */}
                <h3 className="eyebrow hidden text-ink/60 sm:block">This week</h3>
                <div className="mt-3 hidden grid-cols-7 gap-3 sm:grid">
                  {dates.slice(0, 7).map((d, i) => {
                    const { weekday, day, month } = formatDateParts(d);
                    const available = open(d).length > 0;
                    return (
                      <ChoiceButton
                        key={d}
                        selected={date === d}
                        disabled={!available}
                        aria-label={`${formatDateLong(d)}${available ? "" : " (no more tables today)"}`}
                        onClick={() => chooseDate(d)}
                        className="flex flex-col items-center py-2.5"
                      >
                        <span className="eyebrow">{i === 0 ? "Today" : weekday}</span>
                        <span className="font-display text-2xl font-black">{day}</span>
                        <span className="eyebrow opacity-70">{month}</span>
                      </ChoiceButton>
                    );
                  })}
                </div>

                <h3 className="eyebrow hidden text-ink/60 sm:mt-6 sm:block">
                  Booking ahead? Choose any date in the next {bookingRules.windowMonths} months
                </h3>
                <div className="sm:mt-3">
                  <BookingCalendar
                    dates={dates}
                    isAvailable={(d) => open(d).length > 0}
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
              <Field label="Email" error={errors.email}>
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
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
              <div className="md:col-span-2">
                <label className="flex items-start gap-3 text-sm leading-relaxed text-ink/75">
                  <input
                    type="checkbox"
                    name="consent"
                    checked={consent}
                    onChange={(e) => {
                      setConsent(e.target.checked);
                      if (e.target.checked) setConsentError(null);
                    }}
                    className="mt-0.5 size-4 shrink-0 accent-ember"
                  />
                  {CONSENT_TEXT}
                </label>
                {consentError && (
                  <p role="alert" className="mt-2 text-sm text-ember">
                    {consentError}
                  </p>
                )}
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
                      if (time && !open(d).includes(time)) setTime(null);
                    }}
                    className={editClass(errors.date)}
                  >
                    {dates
                      .filter((d) => open(d).length > 0)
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

function Confirmation({ reservation, sentVia }: { reservation: ReservationInput; sentVia: SentVia }) {
  return (
    <div className="py-6 md:py-10" role="status">
      <p className="eyebrow text-ember">Reference {reservation.reference}</p>
      <h2 className="mt-4 font-display text-4xl font-black uppercase leading-none md:text-6xl">
        Request sent.
      </h2>
      <p className="mt-6 max-w-xl leading-relaxed text-ink/75">
        {sentVia === "flair"
          ? "Our reservations team has your request. We’ll confirm your table by phone or WhatsApp shortly."
          : sentVia === "email"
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
          {sentVia === "flair" ? "Message us on WhatsApp" : sentVia === "email" ? "Open WhatsApp again" : "Send on WhatsApp"}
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
      <h2 id="step-title" className="font-display text-2xl font-black uppercase leading-none md:text-4xl">
        {title}
      </h2>
      {subtitle && <p className="mt-3 text-ink/70">{subtitle}</p>}
      {error && (
        <p role="alert" className="mt-4 text-sm font-medium text-ember">
          {error}
        </p>
      )}
      <div className="mt-5 md:mt-8">{children}</div>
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
