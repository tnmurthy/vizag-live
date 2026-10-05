// Advertising enquiries from /advertise, stored in vizag.ad_enquiries. The
// public key may insert but not read (RLS), so the row is not requested back.
// A hidden "website" field catches bots: if it is filled, nothing is stored
// but the visitor sees the normal thank-you. Mirrors telangana.live's
// adEnquiryService.js.

export const AD_SLOTS = {
  top_banner: 'Top banner (desktop)',
  sidebar: 'Sidebar card',
  area_spotlight: 'Area page spotlight',
  other: 'Something else',
} as const;

export type AdSlotKey = keyof typeof AD_SLOTS;

export interface AdEnquiryForm {
  name: string;
  business: string;
  contact: string;
  interest: string;
  area: string;
  message: string;
  website: string;
}

export type AdEnquiryErrors = Partial<Record<keyof AdEnquiryForm | 'form', string>>;
export type AdEnquiryResult = { ok: true } | { ok: false; errors: AdEnquiryErrors };

type TextField = 'name' | 'business' | 'contact' | 'area' | 'message';
const LIMITS: Record<TextField, [number, number]> = {
  name: [2, 100], business: [2, 150], contact: [5, 150], area: [0, 100], message: [0, 1500],
};

type Insert = (row: Record<string, string | null>) => Promise<{ error: unknown }>;

function clean(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** Field errors for an enquiry; an empty object means it is valid. */
export function validateAdEnquiry(form: AdEnquiryForm): AdEnquiryErrors {
  const errors: AdEnquiryErrors = {};
  for (const [field, [min, max]] of Object.entries(LIMITS) as [TextField, [number, number]][]) {
    const len = clean(form[field]).length;
    if (len < min || len > max) {
      errors[field] = min > 0 ? `Please enter ${field} (${min}–${max} characters).` : `Keep ${field} under ${max} characters.`;
    }
  }
  if (!Object.prototype.hasOwnProperty.call(AD_SLOTS, form.interest)) {
    errors.interest = 'Please choose a slot.';
  }
  return errors;
}

// supabase-js is loaded on submit, keeping it out of the page bundle.
const defaultInsert: Insert = async (row) => {
  const { getSupabase } = await import('./supabase');
  const supabase = getSupabase();
  if (!supabase) return { error: new Error('Supabase is not configured') };
  const { error } = await supabase.from('ad_enquiries').insert([row]);
  return { error };
};

/** Submit an enquiry. `insert` is injectable for tests. */
export async function submitAdEnquiry(form: AdEnquiryForm, insert: Insert = defaultInsert): Promise<AdEnquiryResult> {
  if (clean(form.website)) return { ok: true };

  const errors = validateAdEnquiry(form);
  if (Object.keys(errors).length) return { ok: false, errors };

  const { error } = await insert({
    name: clean(form.name),
    business: clean(form.business),
    contact: clean(form.contact),
    interest: form.interest,
    area: clean(form.area) || null,
    message: clean(form.message) || null,
  });
  if (error) {
    console.error('Ad enquiry failed:', error);
    return { ok: false, errors: { form: 'Your enquiry could not be sent. Please try again in a few minutes.' } };
  }
  return { ok: true };
}
