'use client';

import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { AD_SLOTS, submitAdEnquiry, type AdEnquiryErrors, type AdEnquiryForm } from '@/lib/adEnquiry';

const EMPTY: AdEnquiryForm = { name: '', business: '', contact: '', interest: 'area_spotlight', area: '', message: '', website: '' };

const inputClass = 'w-full rounded-lg bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 px-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-vizag-green/40 focus:border-vizag-green';

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">{label}</span>
      {children}
      {error && <span className="block text-xs text-red-600 dark:text-red-300 mt-1">{error}</span>}
    </label>
  );
}

export default function AdvertiseForm() {
  const [form, setForm] = useState<AdEnquiryForm>(EMPTY);
  const [errors, setErrors] = useState<AdEnquiryErrors>({});
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');

  const set = (field: keyof AdEnquiryForm) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [field]: e.target.value });

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setState('sending');
    const result = await submitAdEnquiry(form);
    if (result.ok) {
      setState('sent');
      setForm(EMPTY);
      setErrors({});
    } else {
      setState('idle');
      setErrors(result.errors);
    }
  };

  if (state === 'sent') {
    return (
      <p role="status" className="mt-4 text-sm text-emerald-700 dark:text-emerald-300">
        Thank you. We have your enquiry and will contact you shortly.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 grid gap-4 md:grid-cols-2" noValidate>
      <Field label="Your name" error={errors.name}>
        <input className={inputClass} value={form.name} onChange={set('name')} autoComplete="name" />
      </Field>
      <Field label="Business" error={errors.business}>
        <input className={inputClass} value={form.business} onChange={set('business')} autoComplete="organization" />
      </Field>
      <Field label="Phone or email" error={errors.contact}>
        <input className={inputClass} value={form.contact} onChange={set('contact')} />
      </Field>
      <Field label="Slot" error={errors.interest}>
        <select className={inputClass} value={form.interest} onChange={set('interest')}>
          {Object.entries(AD_SLOTS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </Field>
      <Field label="Area you serve (optional)" error={errors.area}>
        <input className={inputClass} value={form.area} onChange={set('area')} placeholder="e.g. Gajuwaka" />
      </Field>
      <Field label="Message (optional)" error={errors.message}>
        <input className={inputClass} value={form.message} onChange={set('message')} />
      </Field>
      {/* Honeypot: hidden from people, filled by bots. */}
      <input
        type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
        className="hidden" value={form.website} onChange={set('website')}
      />
      <div className="md:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          We use these details only to reply to you. See our <Link href="/privacy" className="underline">privacy policy</Link>.
        </p>
        <button
          type="submit" disabled={state === 'sending'}
          className="rounded-lg bg-vizag-green text-white font-bold px-6 py-3 text-sm hover:brightness-110 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-vizag-green disabled:opacity-60"
        >
          {state === 'sending' ? 'Sending…' : 'Send enquiry'}
        </button>
      </div>
      {errors.form && <p role="alert" className="md:col-span-2 text-sm text-red-600 dark:text-red-300">{errors.form}</p>}
    </form>
  );
}
