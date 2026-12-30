import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const alt = 'Snoop UI. Understand your real UI, not just your code. A workbench for React that runs in your dev server.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const asset = (name: string) => readFile(join(process.cwd(), 'src/assets/og', name));

export default async function Image() {
  const [wordmark, light, medium, mono, icon] = await Promise.all([
    asset('plus-jakarta-sans-latin-800-normal.woff'),
    asset('inter-tight-latin-300-normal.woff'),
    asset('inter-tight-latin-500-normal.woff'),
    asset('jetbrains-mono-latin-400-normal.woff'),
    asset('icon.svg'),
  ]);
  const mark = `data:image/svg+xml;base64,${icon.toString('base64')}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: '#111129',
          color: '#ffffff',
          fontFamily: 'Inter Tight',
        }}
      >
        {/* Brand glows: purple top-left, pink and orange bottom-right. */}
        <div style={{ position: 'absolute', top: 0, left: 0, width: 1200, height: 630, display: 'flex', backgroundImage: 'radial-gradient(circle at 0px 0px, rgba(113,63,255,0.55) 0px, rgba(113,63,255,0) 700px)' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, width: 1200, height: 630, display: 'flex', backgroundImage: 'radial-gradient(circle at 1200px 630px, rgba(255,73,180,0.5) 0px, rgba(255,147,69,0.16) 380px, rgba(255,147,69,0) 640px)' }} />

        {/* Large mark, bottom right */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={mark} width={380} height={269} alt="" style={{ position: 'absolute', right: 56, bottom: 36 }} />

        {/* Wordmark */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mark} width={84} height={59} alt="" />
          <div style={{ display: 'flex', fontFamily: 'Plus Jakarta Sans', fontWeight: 800, fontSize: 52, letterSpacing: -1.5 }}>
            <span>Snoop&nbsp;</span>
            <span style={{ color: '#ff49b4' }}>UI</span>
          </div>
        </div>

        {/* Headline */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 92, fontWeight: 300, lineHeight: 1.02, letterSpacing: -3.5 }}>
            <span>Understand your&nbsp;</span>
            <span style={{ color: '#a98bff' }}>real UI.</span>
          </div>
          <div style={{ display: 'flex', fontSize: 92, fontWeight: 300, lineHeight: 1.02, letterSpacing: -3.5, color: '#a9a3c2' }}>
            Not just your code.
          </div>
          <div style={{ display: 'flex', marginTop: 26, fontSize: 30, fontWeight: 300, color: '#a9a3c2', letterSpacing: -0.4 }}>
            A workbench for React that runs in your dev server.
          </div>
        </div>

        {/* Footer: install command and what it does */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '14px 24px',
              borderRadius: 999,
              border: '1.5px solid rgba(255,255,255,0.22)',
              background: 'rgba(255,255,255,0.05)',
              fontFamily: 'JetBrains Mono',
              fontSize: 26,
              color: '#ffffff',
            }}
          >
            npm i -D snoop-ui
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Plus Jakarta Sans', data: wordmark, weight: 800, style: 'normal' },
        { name: 'Inter Tight', data: light, weight: 300, style: 'normal' },
        { name: 'Inter Tight', data: medium, weight: 500, style: 'normal' },
        { name: 'JetBrains Mono', data: mono, weight: 400, style: 'normal' },
      ],
    },
  );
}
