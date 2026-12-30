"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  findService,
  serviceCategories,
} from "@/content/services";
import { site, whatsappHref } from "@/content/site";
import { cn } from "@/lib/utils";
import { disciplines } from "@/content/disciplines";
import {
  contactBudgets,
  contactLimits,
  validateContact,
} from "@/lib/contact-validation";

const OTHER = "Something else";

const budgets = contactBudgets;

// The disciplines have their own group; a category with nothing else in it is left out.
const serviceGroups = serviceCategories.map((category) => ({
  ...category,
  services: category.services.filter(
    (service) => !disciplines.some((discipline) => discipline.name === service.name),
  ),
})).filter((category) => category.services.length > 0);

type Values = import("@/lib/contact-validation").ContactValues;
type Errors = import("@/lib/contact-validation").ContactErrors;
const validate = validateContact;

const empty: Values = {
  name: "",
  email: "",
  phone: "",
  service_type: "",
  budget: "",
  message: "",
};

// What was typed, kept in this tab until it is sent, so Back does not lose it.
const DRAFT = "nx-contact-draft";
const never = () => () => {};

function readDraft() {
  try {
    return sessionStorage.getItem(DRAFT);
  } catch {
    return null;
  }
}

function keepDraft(values: Values | null) {
  try {
    if (values) sessionStorage.setItem(DRAFT, JSON.stringify(values));
    else sessionStorage.removeItem(DRAFT);
  } catch {
    // Storage is off or full: the form works the same, only without a draft.
  }
}

const order: (keyof Values)[] = [
  "name",
  "email",
  "phone",
  "service_type",
  "budget",
  "message",
];

function Field({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: keyof Values;
  label: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 flex justify-between text-[0.875rem] font-semibold">
        {label}
        {optional && <span className="text-fg-3">Optional</span>}
      </label>
      {children}
      <p
        id={`${id}-error`}
        className={cn("mt-2 text-sm text-danger", !error && "sr-only")}
        aria-live="polite"
      >
        {error}
      </p>
    </div>
  );
}

export function ContactForm() {
  const params = useSearchParams();
  // ?dienst= is the parameter from before the site went English; old links still use it.
  const requested = params.get("service") ?? params.get("dienst") ?? "";
  // Ids, names and old names; "logo-design" is the name "Logo design" written as a link.
  const preset =
    findService(requested) ?? findService(requested.replaceAll("-", " "));
  const presetDiscipline = disciplines.find(
    (discipline) =>
      discipline.id === requested || discipline.name === requested,
  );
  const presetName = preset?.name ?? presetDiscipline?.name;
  const formRef = useRef<HTMLFormElement>(null);
  const sendingRef = useRef(false);
  const requestIdRef = useRef("");
  const submittedAtRef = useRef(0);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const [confirmationAccepted, setConfirmationAccepted] = useState(false);
  const [failureMessage, setFailureMessage] = useState("");
  const doneRef = useRef<HTMLDivElement>(null);

  const reduced = useReducedMotion();
  const [planeReady, setPlaneReady] = useState(false);

  // Until something is typed here, the form shows the draft, with the service the link asked for.
  const draft = useSyncExternalStore(never, readDraft, () => null);
  const [typed, setValues] = useState<Values | null>(null);
  const values: Values = typed ?? {
    ...empty,
    ...(draft && (JSON.parse(draft) as Values)),
    ...(presetName && { service_type: presetName }),
  };
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">(
    "idle",
  );

  // The form collapses on success; bring the confirmation into view.
  useEffect(() => {
    if (status === "sent") doneRef.current?.focus();
  }, [status]);

  const update = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const next = { ...values, [e.target.name]: e.target.value };
    requestIdRef.current = "";
    submittedAtRef.current = 0;
    setValues(next);
    keepDraft(next);
    // A choice made here replaces the one in the link, also after Back.
    if (e.target.name === "service_type" && requested) {
      const url = new URL(window.location.href);
      url.searchParams.delete("service");
      url.searchParams.delete("dienst");
      window.history.replaceState(null, "", url);
    }
    // After a first submit attempt, errors clear as soon as a field is fixed.
    if (touched) setErrors(validate(next));
  };

  const describe = (id: keyof Values) => ({
    "aria-invalid": errors[id] ? true : undefined,
    "aria-describedby": `${id}-error`,
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sendingRef.current) return;
    setTouched(true);
    const found = validate(values);
    setErrors(found);
    const first = order.find((key) => found[key]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
      return;
    }

    sendingRef.current = true;
    // Hold on to a restored draft: the confirmation still needs it once the draft is cleared.
    setValues(values);
    requestIdRef.current ||= crypto.randomUUID();
    submittedAtRef.current ||= Date.now();
    setStatus("sending");
    setFailureMessage("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          website: honeypotRef.current?.value ?? "",
          request_id: requestIdRef.current,
          submitted_at: submittedAtRef.current,
        }),
        signal: AbortSignal.timeout(20000),
      });
      const result = await res.json();
      if (
        !res.ok ||
        result.success !== true ||
        result.notificationAccepted !== true
      ) {
        if (result.errors) setErrors(result.errors);
        throw new Error(result.error || "Sending was not confirmed.");
      }
      setConfirmationAccepted(result.confirmationAccepted === true);
      keepDraft(null);
      setStatus("sent");
    } catch (error) {
      setFailureMessage(
        error instanceof Error && error.name === "Error"
          ? error.message
          : "Sending was not confirmed. Please try again.",
      );
      setStatus("failed");
    } finally {
      sendingRef.current = false;
    }
  };

  if (status === "sent") {
    return (
      <div
        ref={doneRef}
        tabIndex={-1}
        className="relative isolate scroll-mt-28 overflow-clip rounded-[var(--r-lg)] bg-bg-2 p-8 outline-none"
        role="status"
      >
        {/* The paper plane of the homepage takes the message away, behind the text and inside this card. */}
        {!reduced && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
            initial={{ x: "0%", y: "0%", rotate: 0 }}
            // Drops back a little, then climbs away in a curve.
            animate={planeReady ? { x: ["0%", "-3%", "115%"], y: ["0%", "3%", "-130%"], rotate: [0, 4, -12] } : undefined}
            transition={{ duration: 1.8, times: [0, 0.24, 1], ease: ["easeInOut", [0.5, 0, 0.75, 0.5]], y: { duration: 1.8, times: [0, 0.24, 1], ease: ["easeInOut", [0.7, 0, 0.85, 0.5]] } }}
          >
            <Image
              src="/paper/plane.webp"
              alt=""
              width={1200}
              height={800}
              sizes="13rem"
              loading="eager"
              className="absolute bottom-4 left-4 h-auto w-52"
              onLoad={() => setPlaneReady(true)}
            />
          </motion.div>
        )}
        <p className="meta mb-5 text-ok">Sent</p>
        <p className="t-h2 max-w-[16ch]">
          Thank you, {values.name.split(" ")[0]}.
        </p>
        <p className="t-body mt-5 max-w-[40ch]">
          We reply within {site.responseTime} on working days at {values.email}.
        </p>
        <p className="t-small mt-4 max-w-[44ch]">
          {confirmationAccepted
            ? "We sent a confirmation to your email. If it is not in your inbox within a few minutes, check your spam folder."
            : "Your request was received, but the confirmation email could not be sent. You do not need to fill in the form again."}
        </p>
        <button
          type="button"
          className="link-arrow link-line mt-8 py-1"
          onClick={() => {
            setValues(empty);
            requestIdRef.current = "";
            submittedAtRef.current = 0;
            setErrors({});
            setTouched(false);
            setStatus("idle");
          }}
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      noValidate
      aria-busy={status === "sending"}
      className="grid gap-8"
    >
      {presetName && values.service_type === presetName && (
        <p className="t-lead">
          About: <strong className="font-semibold text-fg">{presetDiscipline?.label ?? presetName}</strong>
        </p>
      )}
      <fieldset disabled={status === "sending"} className="contents">
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="website">Leave this field empty</label>
          <input
            ref={honeypotRef}
            id="website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>
        <div className="grid gap-8 sm:grid-cols-2 sm:gap-x-8">
          <Field id="name" label="Name" error={errors.name}>
            <input
              id="name"
              name="name"
              required
              maxLength={contactLimits.name}
              autoComplete="name"
              className="field"
              value={values.name}
              onChange={update}
              {...describe("name")}
            />
          </Field>
          <Field id="email" label="Email" error={errors.email}>
            <input
              id="email"
              name="email"
              required
              maxLength={contactLimits.email}
              type="email"
              autoComplete="email"
              inputMode="email"
              className="field"
              value={values.email}
              onChange={update}
              {...describe("email")}
            />
          </Field>
          <Field
            id="service_type"
            label="What is it about?"
            error={errors.service_type}
          >
            <select
              id="service_type"
              name="service_type"
              required
              className="field"
              value={values.service_type}
              onChange={update}
              {...describe("service_type")}
            >
              <option value="">Choose a service</option>
              <optgroup label="Disciplines">
                {disciplines.map((discipline) => (
                  <option key={discipline.id} value={discipline.name}>
                    {discipline.label}
                  </option>
                ))}
              </optgroup>
              {serviceGroups.map((category) => (
                <optgroup key={category.id} label={category.title}>
                  {category.services.map((service) => (
                    <option key={service.id} value={service.name}>
                      {service.name}
                    </option>
                  ))}
                </optgroup>
              ))}
              <option value={OTHER}>{OTHER}</option>
            </select>
          </Field>
          <Field
            id="phone"
            label="Phone or WhatsApp"
            optional
            error={errors.phone}
          >
            <input
              id="phone"
              name="phone"
              maxLength={contactLimits.phone}
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              className="field"
              value={values.phone}
              onChange={update}
              {...describe("phone")}
            />
          </Field>
        </div>

        <Field id="budget" label="Budget" optional>
          <select
            id="budget"
            name="budget"
            className="field"
            value={values.budget}
            onChange={update}
          >
            <option value="">No preference</option>
            {budgets.map((budget) => (
              <option key={budget} value={budget}>
                {budget}
              </option>
            ))}
          </select>
        </Field>

        <Field id="message" label="Your project" error={errors.message}>
          <textarea
            id="message"
            name="message"
            required
            minLength={10}
            maxLength={contactLimits.message}
            rows={5}
            className="field"
            placeholder="What kind of business do you have, and what needs to be made?"
            value={values.message}
            onChange={update}
            {...describe("message")}
          />
        </Field>

        {status === "failed" && (
          <p
            role="alert"
            className="border-l-2 border-danger pl-4 text-[0.9375rem]"
          >
            {failureMessage} You can also reach us with a{" "}
            <a
              href={whatsappHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              WhatsApp message
            </a>
            .
          </p>
        )}

        <div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={status === "sending"}
          >
            {status === "sending" ? "Sending…" : "Send"}
          </button>
        </div>
      </fieldset>
    </form>
  );
}
