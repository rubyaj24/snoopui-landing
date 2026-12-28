/*
 * "How it compares": what Snoop adds next to the tools React developers already use.
 * Grounded in the snoop-ui README ("How Snoop compares") and each tool's built-in features.
 */

type Level = 'yes' | 'partial' | 'no' | 'na';
const tools = ['Snoop UI', 'Storybook', 'React DevTools', 'Browser DevTools', 'Onlook'] as const;

const rows: { label: string; note?: string; v: [Level, Level, Level, Level, Level] }[] = [
  { label: 'Component catalog from your repo', note: 'No stories or setup per component', v: ['yes', 'no', 'partial', 'no', 'na'] },
  { label: 'Where each style comes from', note: 'File and line, across CSS, CSS Modules and Tailwind', v: ['yes', 'no', 'no', 'partial', 'na'] },
  { label: 'Measured size and spacing of real renders', v: ['yes', 'partial', 'no', 'yes', 'na'] },
  { label: 'Unused components and exports', v: ['yes', 'no', 'no', 'no', 'na'] },
  { label: 'Design token checks', note: 'Hardcoded values and near-matches', v: ['yes', 'no', 'no', 'no', 'na'] },
  { label: 'Render a component in isolation', v: ['yes', 'yes', 'no', 'no', 'na'] },
  { label: 'Authored stories and component docs', v: ['no', 'yes', 'no', 'no', 'na'] },
  { label: 'Edit visually and write back to code', v: ['no', 'no', 'no', 'no', 'yes'] },
  { label: 'Performance profiling', v: ['no', 'no', 'yes', 'yes', 'na'] },
];

const labels: Record<Level, string> = { yes: 'Yes', partial: 'Partly', no: 'No', na: 'Not its focus' };

function Mark({ level }: { level: Level }) {
  return (
    <span className={`cmp-mark cmp-${level}`} title={labels[level]}>
      <span aria-hidden="true" className="cmp-dot" />
      <span className="sr-only">{labels[level]}</span>
    </span>
  );
}

const pairings: [string, string][] = [
  ['Storybook', 'Keep it for authored stories, docs and story-based tests. Snoop covers the components that never got a story.'],
  ['React DevTools', 'Keep it for props, state and profiling. Snoop adds the source side: where a component is used and where its styles come from.'],
  ['Browser DevTools', 'Keep it for deep browser debugging. Snoop ties what you measure back to the component and the line that set it.'],
  ['Onlook', 'Use it to change UI visually. Snoop is for understanding what is already there, and does not edit your code.'],
];

export function Compare() {
  return (
    <>
      <figure className="mt-8">
        <div className="cmp-wrap">
          <table className="cmp">
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">Capability</span></th>
                {tools.map((t, i) => <th key={t} scope="col" className={i === 0 ? 'cmp-us' : undefined}>{t}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row">
                    <span className="cmp-label">{r.label}</span>
                    {r.note && <span className="cmp-note">{r.note}</span>}
                  </th>
                  {r.v.map((lv, i) => <td key={tools[i]} className={i === 0 ? 'cmp-us' : undefined}><Mark level={lv} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <figcaption className="caption flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5"><Mark level="yes" /> Built in</span>
          <span className="inline-flex items-center gap-1.5"><Mark level="partial" /> Partly</span>
          <span className="inline-flex items-center gap-1.5"><Mark level="no" /> Not available</span>
          <span className="inline-flex items-center gap-1.5"><Mark level="na" /> Not its focus</span>
          <span>Built-in features only. Add-ons and plugins can change this.</span>
        </figcaption>
      </figure>

      <div className="mt-12 grid gap-x-6 gap-y-6 sm:grid-cols-2">
        {pairings.map(([tool, body]) => (
          <div key={tool}>
            <h3 className="font-normal">With {tool}</h3>
            <p className="mt-1 max-w-[30rem] text-[var(--muted)]">{body}</p>
          </div>
        ))}
      </div>
    </>
  );
}
