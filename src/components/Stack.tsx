import { uiCopy } from '../data/copy'
import { stackRows } from '../data/stack'
import { SectionHeading } from './SectionHeading'
import { SnapPage } from './SnapPage'

export const Stack = () => {
  return (
    <SnapPage id="stack">
      <SectionHeading index="04" title={uiCopy.sectionStack} />
      <dl>
        {stackRows.map((row) => (
          <div key={row.id} className="grid gap-1 border-b border-[var(--line)] py-2.5 md:grid-cols-[6.5rem_1fr]">
            <dt className="text-[13.5px] text-[var(--muted)]">{row.title}</dt>
            <dd className="text-[13.5px]">{row.line}</dd>
          </div>
        ))}
      </dl>
    </SnapPage>
  )
}
