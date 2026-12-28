import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const alt = 'Snoop UI. Understand your UI, not just your code.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  const lockup = await readFile(join(process.cwd(), 'public/images/lockup.png'));
  const src = `data:image/png;base64,${lockup.toString('base64')}`;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#111129', color: '#fff', padding: 72 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={420} height={130} alt="" style={{ borderRadius: 20 }} />
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 84, lineHeight: 1.05, letterSpacing: -3, fontWeight: 600 }}>
          <span>Understand your UI.</span>
          <span style={{ color: '#a9a3c2' }}>Not just your code.</span>
        </div>
      </div>
    ),
    size,
  );
}
