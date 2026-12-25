import { uiCopy } from '../data/copy'
import { stackGroups } from '../data/stack'
import { SectionHeading } from './SectionHeading'
import { SnapPage } from './SnapPage'

export const Stack = () => {
  return (
    <SnapPage id="stack" roomy>
      <SectionHeading index="04" title={uiCopy.sectionStack} />
      <dl>
        {stackGroups.map((group) => (
          <div key={group.id} className="grid gap-1 border-b border-[var(--line)] py-2.5 md:grid-cols-[6.5rem_1fr]">
            <dt className="text-[13.5px] text-[var(--muted)]">{group.title}</dt>
            <dd className="text-[13.5px]">{group.items.join('  ·  ')}</dd>
          </div>
        ))}
      </dl>
    </SnapPage>
  )
}
