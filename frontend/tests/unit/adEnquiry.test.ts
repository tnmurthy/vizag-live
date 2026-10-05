import { describe, it, expect, vi, beforeEach } from 'vitest';
import { submitAdEnquiry, validateAdEnquiry, type AdEnquiryForm } from '../../lib/adEnquiry';

// Enquiries from /advertise go to vizag.ad_enquiries, which the public key may
// insert into but never read. Same behaviour as telangana.live's service.

const VALID: AdEnquiryForm = {
  name: 'Ravi Kumar', business: 'Ravi Opticals', contact: 'ravi@example.com',
  interest: 'area_spotlight', area: 'Gajuwaka', message: 'Interested in a month.', website: '',
};

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('validateAdEnquiry', () => {
  it('accepts a complete enquiry', () => {
    expect(validateAdEnquiry(VALID)).toEqual({});
  });

  it('requires name, business and contact', () => {
    const errors = validateAdEnquiry({ ...VALID, name: '', business: ' ', contact: 'x' });
    expect(Object.keys(errors).sort()).toEqual(['business', 'contact', 'name']);
  });

  it('rejects an unknown slot type', () => {
    expect(validateAdEnquiry({ ...VALID, interest: 'popup' })).toHaveProperty('interest');
  });

  it('rejects an over-long message', () => {
    expect(validateAdEnquiry({ ...VALID, message: 'x'.repeat(1501) })).toHaveProperty('message');
  });
});

describe('submitAdEnquiry', () => {
  it('inserts trimmed fields, with empty optional fields as null', async () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    const result = await submitAdEnquiry({ ...VALID, name: '  Ravi Kumar ', area: ' ', message: '' }, insert);
    expect(result).toEqual({ ok: true });
    expect(insert).toHaveBeenCalledWith({
      name: 'Ravi Kumar', business: 'Ravi Opticals', contact: 'ravi@example.com',
      interest: 'area_spotlight', area: null, message: null,
    });
  });

  it('silently drops submissions that fill the hidden honeypot field', async () => {
    const insert = vi.fn();
    expect(await submitAdEnquiry({ ...VALID, website: 'http://spam.example' }, insert)).toEqual({ ok: true });
    expect(insert).not.toHaveBeenCalled();
  });

  it('reports invalid input without inserting', async () => {
    const insert = vi.fn();
    const result = await submitAdEnquiry({ ...VALID, contact: '' }, insert);
    expect(result.ok).toBe(false);
    expect(insert).not.toHaveBeenCalled();
  });

  it('reports a failed insert', async () => {
    const insert = vi.fn().mockResolvedValue({ error: { message: 'denied' } });
    expect(await submitAdEnquiry(VALID, insert)).toEqual({ ok: false, errors: { form: expect.any(String) } });
  });

  it('fails cleanly when Supabase is not configured', async () => {
    const result = await submitAdEnquiry(VALID);
    expect(result).toEqual({ ok: false, errors: { form: expect.any(String) } });
  });
});
