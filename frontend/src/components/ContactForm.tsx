'use client';

import Link from 'next/link';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ApiError, ENQUIRY_AREAS, submitEnquiry, type EnquiryArea, type EnquiryType } from '@/lib/api';

/*
 * The contact form. The view (company / student / other) comes from /contact?for=…; the stored
 * enquiry type stays company / student / other. Fields and wording for "company" follow
 * docs/website-content.md (Start a Project).
 */

type FieldName = 'name' | 'email' | 'organization' | 'company_url' | 'stage' | 'area' | 'timeline' | 'budget' | 'message';
type Values = Record<FieldName, string> & { website: string };

const EMPTY: Values = {
  name: '',
  email: '',
  organization: '',
  company_url: '',
  stage: '',
  area: '',
  timeline: '',
  budget: '',
  message: '',
  website: '',
};

type FieldSpec = {
  name: FieldName;
  label: string;
  optional?: boolean;
  kind?: 'input' | 'textarea' | 'select';
  inputType?: 'text' | 'email' | 'url';
  autoComplete?: string;
  maxLength: number;
  wide?: boolean;
  placeholder?: string;
};

const NAME: FieldSpec = { name: 'name', label: 'Your name', autoComplete: 'name', maxLength: 100 };

const FIELDS: Record<EnquiryType, FieldSpec[]> = {
  // Order: who you are, your company, then the project, with the question last
  company: [
    NAME,
    { name: 'email', label: 'Work email', inputType: 'email', autoComplete: 'email', maxLength: 254 },
    { name: 'organization', label: 'Company', autoComplete: 'organization', maxLength: 150 },
    {
      name: 'company_url',
      label: 'Website or LinkedIn',
      optional: true,
      inputType: 'url',
      autoComplete: 'url',
      maxLength: 200,
      placeholder: 'example.com',
    },
    { name: 'stage', label: 'Stage', optional: true, autoComplete: 'off', maxLength: 100 },
    { name: 'area', label: 'Area', optional: true, kind: 'select', maxLength: 40 },
    { name: 'timeline', label: 'Timeline', optional: true, autoComplete: 'off', maxLength: 100 },
    { name: 'budget', label: 'Budget', optional: true, autoComplete: 'off', maxLength: 100 },
    { name: 'message', label: 'Your business question', kind: 'textarea', maxLength: 3000, wide: true },
  ],
  student: [
    NAME,
    { name: 'email', label: 'Email', inputType: 'email', autoComplete: 'email', maxLength: 254 },
    { name: 'organization', label: 'College / university', optional: true, autoComplete: 'organization', maxLength: 150, wide: true },
    { name: 'message', label: 'Message', kind: 'textarea', maxLength: 3000, wide: true },
  ],
  other: [
    NAME,
    { name: 'email', label: 'Email', inputType: 'email', autoComplete: 'email', maxLength: 254 },
    { name: 'organization', label: 'Organisation', optional: true, autoComplete: 'organization', maxLength: 150, wide: true },
    { name: 'message', label: 'Message', kind: 'textarea', maxLength: 3000, wide: true },
  ],
};

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
// Same rule as the API: a full http(s) URL, or a bare domain such as example.com
const BARE_DOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+(?::\d{1,5})?(?:[/?#]\S*)?$/i;

function isWebAddress(value: string): boolean {
  if (!value.includes('://')) return BARE_DOMAIN_RE.test(value);
  try {
    const url = new URL(value);
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname.includes('.') && !/\s/.test(value);
  } catch {
    return false;
  }
}

function validate(type: EnquiryType, v: Values): Partial<Record<FieldName, string>> {
  const errors: Partial<Record<FieldName, string>> = {};
  if (v.name.trim().length < 2) errors.name = 'Enter your name (at least 2 characters).';
  if (!EMAIL_RE.test(v.email.trim())) errors.email = 'Enter a valid email address, like name@company.com.';
  if (type === 'company' && !v.organization.trim()) errors.organization = 'Enter the name of your company.';
  if (type === 'company' && v.company_url.trim() && !isWebAddress(v.company_url.trim())) {
    errors.company_url = 'Enter a web address, like example.com or a link to your LinkedIn page.';
  }
  if (v.message.trim().length < 10) {
    errors.message =
      type === 'company'
        ? 'Describe your business question (at least 10 characters).'
        : 'Write a message of at least 10 characters.';
  }
  return errors;
}

const fieldId = (name: FieldName) => `contact-${name}`;
const errorId = (name: FieldName) => `contact-${name}-error`;

const inputCls =
  'mt-1 w-full rounded-xl border bg-[var(--surface)] px-3.5 py-2.5 text-sm font-normal text-[var(--foreground)] placeholder:text-[var(--muted)]/70';
const labelCls = 'block text-sm font-medium text-[var(--foreground)]';

export default function ContactForm({ type }: { type: EnquiryType }) {
  const fields = FIELDS[type];
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const successRef = useRef<HTMLParagraphElement>(null);

  const set = (name: keyof Values, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    // Clear a field's error as soon as it is edited
    if (name in errors) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  function showErrors(found: Partial<Record<FieldName, string>>, summary: string) {
    setErrors(found);
    setFormError(summary);
    // Focus the first field with an error, in the order the fields appear
    const first = fields.find((f) => found[f.name]);
    if (first) requestAnimationFrame(() => document.getElementById(fieldId(first.name))?.focus());
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSent(false);
    setFormError('');
    const found = validate(type, values);
    const count = Object.keys(found).length;
    if (count > 0) {
      showErrors(found, count === 1 ? 'Please correct the field marked below.' : `Please correct the ${count} fields marked below.`);
      return;
    }

    setBusy(true);
    try {
      const companyOnly =
        type === 'company'
          ? {
              stage: values.stage.trim(),
              area: (values.area || null) as EnquiryArea | null,
              timeline: values.timeline.trim(),
              budget: values.budget.trim(),
              company_url: values.company_url.trim() || null,
            }
          : {};
      await submitEnquiry({
        type,
        name: values.name,
        email: values.email,
        organization: values.organization,
        message: values.message,
        ...companyOnly,
        website: values.website,
      });
      setValues(EMPTY);
      setErrors({});
      setSent(true);
      requestAnimationFrame(() => successRef.current?.focus());
    } catch (err) {
      if (err instanceof ApiError && err.status === 422 && Object.keys(err.fields).length > 0) {
        const known = Object.fromEntries(
          Object.entries(err.fields).filter(([k]) => fields.some((f) => f.name === k)),
        ) as Partial<Record<FieldName, string>>;
        if (Object.keys(known).length > 0) {
          showErrors(known, 'Please correct the fields marked below.');
        } else {
          setFormError('Something in the form could not be accepted. Please check it and try again.');
        }
      } else if (err instanceof ApiError && err.status === 429) {
        setFormError('You have sent several messages in the last hour. Please try again later.');
      } else if (err instanceof TypeError) {
        setFormError('Your message could not be sent. Please check your connection and try again.');
      } else {
        setFormError('Something went wrong and your message was not sent. Please try again in a moment.');
      }
    } finally {
      setBusy(false);
    }
  }

  function control(f: FieldSpec): ReactNode {
    const err = errors[f.name];
    const common = {
      id: fieldId(f.name),
      name: f.name,
      value: values[f.name],
      'aria-invalid': err ? true : undefined,
      'aria-describedby': err ? errorId(f.name) : undefined,
      'aria-required': f.optional ? undefined : true,
      className: `${inputCls} ${err ? 'border-[var(--danger)]' : 'border-[var(--border)]'}`,
    } as const;

    if (f.kind === 'textarea') {
      return (
        <>
          <textarea {...common} rows={6} maxLength={f.maxLength} onChange={(e) => set(f.name, e.target.value)} />
          <span className="mt-1 block text-xs font-normal text-[var(--muted)]">
            {values[f.name].length} / {f.maxLength}
          </span>
        </>
      );
    }
    if (f.kind === 'select') {
      return (
        <select {...common} onChange={(e) => set(f.name, e.target.value)}>
          <option value="">Choose an area</option>
          {ENQUIRY_AREAS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      );
    }
    return (
      <input
        {...common}
        type={f.inputType === 'email' ? 'email' : 'text'}
        // type="url" would make the browser reject "example.com"; validation is ours instead
        inputMode={f.inputType === 'url' ? 'url' : undefined}
        autoComplete={f.autoComplete}
        maxLength={f.maxLength}
        placeholder={f.placeholder}
        onChange={(e) => set(f.name, e.target.value)}
      />
    );
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="relative space-y-6 rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-sm sm:p-10"
    >
      {sent && (
        <p
          ref={successRef}
          tabIndex={-1}
          role="status"
          className="rounded-2xl border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] p-4 text-sm font-medium text-[var(--foreground)] focus:outline-none"
        >
          Thank you. Your message has been sent to TFQX.
        </p>
      )}

      {/* Announced to screen readers as soon as it changes */}
      <div aria-live="assertive" className="empty:hidden">
        {formError && (
          <p className="rounded-2xl border border-[var(--danger)]/40 p-4 text-sm font-medium text-[var(--danger)]">{formError}</p>
        )}
      </div>

      <p className="text-xs text-[var(--muted)]">Fields marked &ldquo;(optional)&rdquo; can be left empty.</p>

      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.name} className={f.wide ? 'sm:col-span-2' : undefined}>
            <label htmlFor={fieldId(f.name)} className={labelCls}>
              {f.label}
              {f.optional && <span className="font-normal text-[var(--muted)]"> (optional)</span>}
            </label>
            {control(f)}
            {errors[f.name] && (
              <p id={errorId(f.name)} className="mt-1 text-xs font-medium text-[var(--danger)]">
                {errors[f.name]}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Honeypot: invisible to people, hidden from screen readers and skipped by the keyboard.
          Only bots fill it in; the API then drops the message. Keep the name `website`. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Leave this empty
          <input
            tabIndex={-1}
            autoComplete="off"
            name="website"
            value={values.website}
            onChange={(e) => set('website', e.target.value)}
          />
        </label>
      </div>

      <div className="space-y-3">
        <button
          type="submit"
          disabled={busy}
          aria-disabled={busy}
          className="rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-7 py-3 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {busy ? 'Sending…' : type === 'company' ? 'Send' : 'Send message'}
        </button>
        <p className="text-xs text-[var(--muted)]">
          We store what you send here so we can reply. See{' '}
          <Link href="/privacy" className="font-medium text-[var(--accent-start)] hover:underline">
            how we handle your information
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
