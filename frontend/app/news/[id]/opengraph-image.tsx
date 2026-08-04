import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export const alt = 'Vizag.live Civic Update';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const mockTitle = `Critical Civic Update for Ward ${id}`;

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          backgroundColor: '#0f172a',
          padding: '80px',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div
            style={{
              color: '#38bdf8',
              fontSize: 32,
              fontWeight: 800,
              letterSpacing: 'widest',
            }}
          >
            VIZAG.LIVE CIVIC PULSE
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#047857',
              color: 'white',
              padding: '8px 24px',
              borderRadius: 9999,
              fontSize: 24,
              fontWeight: 600,
            }}
          >
            <span style={{ marginRight: '8px' }}>✓</span> AI Verified
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            marginTop: 'auto',
            marginBottom: 'auto',
          }}
        >
          <div
            style={{
              color: '#f8fafc',
              fontSize: 72,
              fontWeight: 900,
              lineHeight: 1.2,
              maxWidth: 900,
            }}
          >
            {mockTitle}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            width: '100%',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '2px solid #334155',
            paddingTop: '40px',
          }}
        >
          <div
            style={{
              color: '#94a3b8',
              fontSize: 28,
            }}
          >
            Read full story on vizag.live
          </div>
          <div
            style={{
              color: '#cbd5e1',
              fontSize: 28,
              fontWeight: 600,
            }}
          >
            Your City. Real-Time.
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}