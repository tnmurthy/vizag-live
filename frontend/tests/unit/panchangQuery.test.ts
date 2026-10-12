import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from '../../app/api/v2/civic/pulse/panchang/query/route';
import { NextRequest } from 'next/server';

describe('Astrologer AI Query Route', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  it('rejects empty queries with 400 status', async () => {
    const req = new NextRequest('http://localhost:3000/api/v2/civic/pulse/panchang/query', {
      method: 'POST',
      body: JSON.stringify({ query: '' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.decision).toBe('Wait');
  });

  it('falls back gracefully to "Consult Pandit" when GEMINI_API_KEY is unset', async () => {
    delete process.env.GEMINI_API_KEY;
    delete process.env.GOOGLE_API_KEY;

    const req = new NextRequest('http://localhost:3000/api/v2/civic/pulse/panchang/query', {
      method: 'POST',
      body: JSON.stringify({ query: 'Is today a good day to buy a vehicle?' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.decision).toBe('Consult Pandit');
    expect(data.explanation).toMatch(/offline|unconfigured/i);
    expect(data.raw_panchang).toBeDefined();
    expect(data.raw_panchang.tithi).toBeDefined();
  });

  it('sanitizes input and executes Gemini call when API key is configured', async () => {
    process.env.GEMINI_API_KEY = 'test-mock-key';

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    decision: 'Yes',
                    explanation: 'Today features Shukla Dashami and Abhijit Muhurta, making it auspicious.',
                  }),
                },
              ],
            },
          },
        ],
      }),
    });

    global.fetch = mockFetch;

    const req = new NextRequest('http://localhost:3000/api/v2/civic/pulse/panchang/query', {
      method: 'POST',
      body: JSON.stringify({ query: 'Is <script>alert(1)</script> today good?' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.decision).toBe('Yes');
    expect(data.explanation).toContain('Shukla Dashami');
    expect(data.raw_panchang).toBeDefined();

    // Verify fetch prompt enclosed sanitized question between <q> tags
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const calledBody = JSON.parse(mockFetch.mock.calls[0][1].body);
    const promptText = calledBody.contents[0].parts[0].text;
    expect(promptText).toContain('<q>Is alert(1) today good?</q>');
  });
});
